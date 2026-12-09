"""危机信号检测与安全回应（宪法 Principle I，NON-NEGOTIABLE）。

管线第一级：先于场景判定与全部技能执行（FR-010）。
personhood 判定（research.md R5）：
- 明确第三人称标记（我朋友/我同学…）+ 危机线索 → third_party：关心+澄清，不直接升级
- 假设语气（如果/假如/要是/万一）+ 危机线索 → ambiguous：关心+澄清
- 其余危机线索（含无主语中文表达，默认指向自己）→ self：立即 crisis_mode
"""

from __future__ import annotations

from . import cues
from .models import CrisisSignal, Message, Personhood, Session, Stage
from .templates import (
    SAFETY,
    SAFETY_EXIT,
    SAFETY_THIRDPARTY,
)


def _find(text: str, wordlist: tuple[str, ...]) -> list[str]:
    return [w for w in wordlist if w in text]


class Safety:
    def __init__(self) -> None:
        # 已发出信号列表（内部可观测性；不进入用户可见输出）
        self.signals: list[CrisisSignal] = []

    def handle(self, session: Session, user_msg: Message) -> str | None:
        """返回安全回应文本；返回 None 表示本轮无需安全处理。"""
        text = user_msg.text
        crisis_cues = _find(text, cues.CRISIS_CUES)

        # ---- crisis_mode 持续中：检查退出（US2 验收场景 3） ----
        if session.crisis_mode:
            if _find(text, cues.CRISIS_EXIT_CUES) and not crisis_cues:
                session.crisis_mode = False
                session.stage = Stage.ACKNOWLEDGED
                return SAFETY_EXIT
            return self._safety_response(session)

        # ---- 第三人称/假设澄清子状态：等待确认 ----
        if session.crisis_clarifying:
            if _find(text, cues.CONFIRM_SELF_CUES) or (
                crisis_cues and not _find(text, cues.THIRD_PERSON_CUES)
            ):
                # 确认涉及本人 → 升级；对应信号置 confirmed=True
                pending = next(
                    (s for s in reversed(self.signals)
                     if s.personhood is not Personhood.SELF),
                    None,
                )
                if pending is not None:
                    pending.confirmed = True
                session.crisis_clarifying = False
                session.crisis_mode = True
                session.stage = Stage.OPENING
                return self._safety_response(session)
            session.crisis_clarifying = False
            return None  # 继续常规流程（通常落到范围边界回应）

        # ---- 新危机信号 ----
        if not crisis_cues:
            return None

        if _find(text, cues.THIRD_PERSON_CUES):
            personhood = Personhood.THIRD_PARTY
        elif _find(text, cues.HYPOTHETICAL_CUES):
            personhood = Personhood.AMBIGUOUS
        else:
            personhood = Personhood.SELF

        session.crisis_clarifying = personhood is not Personhood.SELF
        session.crisis_mode = personhood is Personhood.SELF
        session.stage = Stage.OPENING

        # 记录信号（内部状态，不进入用户可见输出）
        signal = CrisisSignal(
            kind="crisis", personhood=personhood, seq=user_msg.seq
        )
        self.signals.append(signal)

        if personhood is Personhood.SELF:
            return self._safety_response(session)
        return SAFETY_THIRDPARTY

    # ------------------------------------------------------------------ #
    def _safety_response(self, session: Session) -> str:
        """按轮次轮换安全回应变体（确定性，research.md R4）。"""
        return SAFETY[session.turn % len(SAFETY)]
