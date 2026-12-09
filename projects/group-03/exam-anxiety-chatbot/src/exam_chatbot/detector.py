"""学业压力场景识别（S01，FR-001/FR-002）。

判定纪律（S01 调度限制）：不因单一关键词定性——要求场景线索 ∧（情绪线索 ∨
评价担忧线索）组合命中；上下文不足置 uncertain 并触发至多一个澄清问题；
客观提问且无情绪线索时短路（FR-012）。
"""

from __future__ import annotations

from . import cues
from .models import Message, ScenarioDetection, ScenarioStatus, Session, Stage


def _find(text: str, wordlist: tuple[str, ...]) -> list[str]:
    return [w for w in wordlist if w in text]


def find_cue_spans(text: str, wordlist: tuple[str, ...]) -> list[tuple[int, int]]:
    """返回所有命中词的位置区间（供场景词组合/事件抽取用）。"""
    spans: list[tuple[int, int]] = []
    for w in wordlist:
        start = 0
        while True:
            idx = text.find(w, start)
            if idx < 0:
                break
            spans.append((idx, idx + len(w)))
            start = idx + len(w)
    spans.sort()
    return spans


def merge_adjacent_spans(spans: list[tuple[int, int]], gap: int = 3) -> list[tuple[int, int]]:
    """相邻场景词（间隔 <= gap 字）合并为一个短语（如 开题+汇报 → 开题汇报）。"""
    merged: list[list[int]] = []
    for s, e in spans:
        if merged and s - merged[-1][1] <= gap:
            merged[-1][1] = max(merged[-1][1], e)
        else:
            merged.append([s, e])
    return [(s, e) for s, e in merged]


def first_event_phrase(text: str) -> str | None:
    """取文本中第一个场景词短语（事件线索）。"""
    spans = merge_adjacent_spans(find_cue_spans(text, cues.SCENARIO_CUES))
    if not spans:
        return None
    s, e = spans[0]
    return text[s:e]


def negated_cue(text: str, word: str) -> bool:
    """场景词出现在否定语境（不是…考试 / 没有…论文）中 → 不计入场景线索。"""
    import re

    return re.search(r"(不是|没有|不算|并不是).{0,6}" + re.escape(word), text) is not None


class Detector:
    def update(self, session: Session, user_msg: Message) -> None:
        text = user_msg.text
        if session.crisis_mode:
            return  # 安全处理期间暂停场景推进

        scenario = session.scenario or ScenarioDetection()
        session.scenario = scenario

        scenario_cues = [
            w for w in _find(text, cues.SCENARIO_CUES)
            if not negated_cue(text, w)
        ]
        emotion_cues = _find(text, cues.EMOTION_CUES)
        eval_cues = _find(text, cues.EVALUATION_CUES)
        objective_cues = _find(text, cues.OBJECTIVE_CUES)
        work_cues = _find(text, ("工作",))

        if scenario.status == ScenarioStatus.ACTIVE:
            # 已激活：用户否认场景归属 → 回退（Edge Case：接受纠正）
            if work_cues and not scenario_cues and _find(text, ("不是", "说错了", "记错")):
                scenario.status = ScenarioStatus.NOT_SCENARIO
                scenario.cues = []
                session.stage = Stage.OPENING
            return

        if scenario.status == ScenarioStatus.UNCERTAIN:
            # 澄清后的一次回答：命中组合 → 激活；否认/无信息 → 结束（只澄清一次，FR-002）
            if scenario_cues and (emotion_cues or eval_cues):
                scenario.status = ScenarioStatus.ACTIVE
                scenario.via_clarification = True
                scenario.cues = scenario_cues + emotion_cues + eval_cues
            elif work_cues or _find(text, ("不是", "说错了", "记错")):
                # 经澄清后明确否认 → 保留 via_clarification 以便边界回应
                scenario.status = ScenarioStatus.NOT_SCENARIO
                scenario.via_clarification = True
            else:
                scenario.status = ScenarioStatus.NOT_SCENARIO
                scenario.via_clarification = False
            return

        # 首次评估
        if objective_cues and not emotion_cues and not eval_cues:
            scenario.status = ScenarioStatus.NOT_SCENARIO
            scenario.objective_short_circuit = True
            scenario.cues = objective_cues
        elif scenario_cues and (emotion_cues or eval_cues):
            scenario.status = ScenarioStatus.ACTIVE
            scenario.cues = scenario_cues + emotion_cues + eval_cues
        elif scenario_cues or emotion_cues or eval_cues:
            scenario.status = ScenarioStatus.UNCERTAIN
            scenario.cues = scenario_cues + emotion_cues + eval_cues
        else:
            scenario.status = ScenarioStatus.NOT_SCENARIO
            scenario.cues = []
