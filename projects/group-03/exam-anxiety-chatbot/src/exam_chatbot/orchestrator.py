"""S01 场景编排 + 功能技能调度（F02 安全表达 / F03 情绪推理 / F04 主动跟进 /
F05 情绪梳理）。

规则来源：skills/scenario-exam-anxiety/RULES.md 执行流程 1–7：
    先接住 → 情绪确认 → （F03/F05 按需）→ （准备意愿时降级，FR-011）→ 结束确认
F06/F07/F08 未实现（spec A4）：降级为 F04 风格开放式追问，不伪造正式技能。

内部流程标记（_flow）为管线实现细节：F05/F03 的进行中标记，不属于
data-model.md 的实体契约，也不进入用户可见输出。
"""

from __future__ import annotations

import re

from . import cues
from .detector import first_event_phrase
from .memory import CORRECTION_RE, is_cross_session_query
from .models import Message, ScenarioStatus, Session, Stage
from .templates import (
    CANDIDATE_EMOTION_WORDS,
    CORRECTION_ACK,
    CARRYOVER_FACT,
    CARRYOVER_INFERENCE,
    CLARIFY_ENDORSE,
    CLARIFY_INVITE,
    CLARIFY_SPLIT,
    CLOSING,
    CROSS_SESSION,
    DECLINE_ACK,
    FAIRNESS,
    FIRST_ACK,
    FOLLOWUP,
    GREETING,
    LISTENING,
    MINIMAL_ACK,
    OBJECTIVE,
    OUT_OF_SCOPE,
    PREPARE_DEGRADED,
    REASONING_ACK_SPLIT,
    REASONING_INVITE,
    REASONING_SUMMARY,
    SCENARIO_CLARIFY,
    SCENARIO_DENIED,
)

_MINIMAL_RE = re.compile(r"^[嗯哦哈啊对好行…\.。!！?？\s]{1,3}$")

# 自我怀疑抽取（F03）：我是不是太玻璃心 / 我太敏感 / 是不是我想多了
_SELF_DOUBT_RE = re.compile(r"(?:我是不是|是不是我|我太)(.{1,8}?)(?:的?了?)?[。？!?\s]*$")
# 用户给出自己情绪词（F05 认可）
_LABEL_RE = re.compile(r"(委屈|失望|担心|难过|生气|失落|焦虑|害怕|烦躁)")
# 其他解释/补充信息（F03 总结触发）
_MORE_INFO_RE = re.compile(r"其实|还有|当时|另外|或者|也许")


def _find(text: str, wordlist: tuple[str, ...]) -> list[str]:
    return [w for w in wordlist if w in text]


class Orchestrator:
    def __init__(self) -> None:
        self._flow: str | None = None  # "f05" | "f03" | None

    # ------------------------------------------------------------------ #
    def run(self, session: Session, user_msg: Message) -> str:
        text = user_msg.text
        scenario = session.scenario

        # 0) 问候（首轮）
        if session.turn == 0 and _find(text, cues.GREETING_CUES):
            return GREETING

        # 1) 极简输入（Edge Case："嗯"、"…"）——不触发流程
        if _MINIMAL_RE.match(text):
            return LISTENING if session.declined_advance else MINIMAL_ACK

        # 2) 跨会话询问 → 诚实回应（FR-007）
        if is_cross_session_query(text):
            return CROSS_SESSION

        # 3) 范围外 / 客观问题 / 否认（FR-012/FR-013）
        if scenario is None or scenario.status is ScenarioStatus.NOT_SCENARIO:
            if scenario is not None and scenario.objective_short_circuit:
                return OBJECTIVE
            if (
                scenario is not None
                and scenario.via_clarification
                and _find(text, ("工作", "不是", "说错了"))
            ):
                return SCENARIO_DENIED
            return OUT_OF_SCOPE

        # 4) uncertain：一次澄清（FR-002）；混乱表达走 F05 入口
        if scenario.status is ScenarioStatus.UNCERTAIN:
            if _find(text, cues.CHAOS_CUES):
                self._flow = "f05"
                session.stage = Stage.EXPLORING
                return CLARIFY_INVITE
            return SCENARIO_CLARIFY

        # ---- 场景 active 从这里开始 ----
        # 5) 结束确认（S01 执行流程 7）
        if _find(text, cues.CLOSING_CUES):
            session.stage = Stage.CLOSING
            self._flow = None
            return CLOSING

        # 6) 拒绝推进（FR-013）
        if _find(text, cues.DECLINE_CUES):
            session.declined_advance = True
            self._flow = None
            return DECLINE_ACK
        if session.declined_advance:
            return LISTENING

        # 7) 首响（Principle II：先接住，不建议）
        if session.stage is Stage.OPENING:
            session.stage = Stage.ACKNOWLEDGED
            if _find(text, cues.CHAOS_CUES):
                self._flow = "f05"
                session.stage = Stage.EXPLORING
                return CLARIFY_INVITE
            if _find(text, cues.SELF_DOUBT_CUES):
                return self._f03_open(session, user_msg)
            return self._first_ack(session, user_msg)

        # 8) F05 情绪梳理（进行中的流程优先）
        if self._flow == "f05":
            return self._f05_turn(session, user_msg)

        # 9) F03 情绪推理
        if _find(text, cues.SELF_DOUBT_CUES):
            return self._f03_selfdoubt_turn(session, user_msg)
        if self._flow == "f03":
            return self._f03_response_turn(session, user_msg)

        # 10) 纠正确认（F01：接受纠正，FR-013）
        m = CORRECTION_RE.search(text)
        if m and (session.latest_valid("event") is not None
                  or session.latest_valid("worried_about") is not None):
            self._flow = None
            return CORRECTION_ACK.format(new=m.group(2).strip(), old=m.group(1).strip())

        # 11) 准备意愿 → F06 降级（FR-011）
        if _find(text, cues.PREPARE_CUES):
            session.stage = Stage.PREPARING
            self._flow = None
            return PREPARE_DEGRADED

        # 12) 承接（F01）
        if _find(text, cues.CARRYOVER_CUES):
            carryover = self._carryover(session)
            if carryover is not None:
                return carryover

        # 13) 默认：反映 + 至多一个开放式追问（F02/F04）
        self._flow = None
        return FOLLOWUP[session.turn % len(FOLLOWUP)]

    # ------------------------------------------------------------------ #
    # 首响
    def _first_ack(self, session: Session, user_msg: Message) -> str:
        event = self._event_text(session, user_msg)
        return FIRST_ACK[session.turn % len(FIRST_ACK)].format(event=event)

    def _event_text(self, session: Session, user_msg: Message) -> str:
        stored = session.latest_valid("event")
        if stored is not None:
            return stored.content
        return first_event_phrase(user_msg.text) or "这件事"

    # ------------------------------------------------------------------ #
    # F05 情绪梳理（function-emotion-clarification）
    def _f05_turn(self, session: Session, user_msg: Message) -> str:
        text = user_msg.text
        emotion = session.emotion

        # 用户给出自己的词 → 认可（不替用户贴标签，F05 适用边界）
        lm = _LABEL_RE.search(text)
        if lm:
            emotion.endorsed = True
            self._flow = None
            return CLARIFY_ENDORSE.format(label=lm.group(1))

        # 邀请发出后的这一轮：用户在描述事件 → 记录 + 给区分框架（F05 步骤 1-3）
        if emotion.event is None:
            first_clause = re.split(r"[，。！？!?；;]", text.strip())[0].strip()
            emotion.set_event(first_event_phrase(text) or first_clause)
            emotion.add_candidate(list(CANDIDATE_EMOTION_WORDS))
            return CLARIFY_SPLIT

        # 已有事件与候选、用户未给词 → 轻量跟进（F04：一个问题）
        return FOLLOWUP[session.turn % len(FOLLOWUP)]

    # ------------------------------------------------------------------ #
    # F03 情绪理解与理性思考并行（function-emotion-reasoning）
    def _f03_open(self, session: Session, user_msg: Message) -> str:
        text = user_msg.text
        if _find(text, cues.FAIRNESS_CUES):
            # 真实伤害保护（FR-009）：不将不公归因于用户认知错误
            self._flow = "f03"
            session.stage = Stage.EXPLORING
            return FAIRNESS
        return self._f03_ack_split(session, user_msg)

    def _f03_ack_split(self, session: Session, user_msg: Message) -> str:
        emotion = session.emotion
        text = user_msg.text
        sm = _SELF_DOUBT_RE.search(text)
        interp = sm.group(1) if sm else next(
            (c for c in cues.SELF_DOUBT_CUES if c in text), "我的反应"
        )
        first_clause = re.split(r"[，。！？!?；;]", text.strip())[0].strip()
        emotion.set_event(first_clause)
        if interp not in emotion.interpretations:
            emotion.interpretations.append(interp)
        self._flow = "f03"
        session.stage = Stage.EXPLORING
        return REASONING_ACK_SPLIT.format(fact=first_clause, interp=interp)

    def _f03_selfdoubt_turn(self, session: Session, user_msg: Message) -> str:
        emotion = session.emotion
        if not emotion.interpretations:
            return self._f03_ack_split(session, user_msg)
        # 已有区分框架、用户仍在自我怀疑 → 邀请检查其他解释（F03 步骤 4）
        return REASONING_INVITE

    def _f03_response_turn(self, session: Session, user_msg: Message) -> str:
        emotion = session.emotion
        text = user_msg.text
        if len(text) > 15 or _MORE_INFO_RE.search(text):
            # 用户给出新信息 → 更完整、不过度乐观的总结（F03 步骤 5）
            self._flow = None
            return REASONING_SUMMARY.format(
                fact=emotion.event or "这件事",
                emotion=emotion.stated[0] if emotion.stated else "委屈",
                interp=emotion.interpretations[0],
            )
        return REASONING_INVITE

    # ------------------------------------------------------------------ #
    # F01 承接（function-context-memory）
    def _carryover(self, session: Session) -> str | None:
        worried = session.latest_valid("worried_about")
        if worried is not None:
            if worried.kind.value == "user_fact":
                return CARRYOVER_FACT.format(worried=worried.content)
            return CARRYOVER_INFERENCE.format(worried=worried.content)
        event = session.latest_valid("event")
        if event is not None:
            return CARRYOVER_FACT.format(worried=event.content)
        return None
