"""会话内上下文记忆（F01，function-context-memory；FR-006/FR-007）。

- 仅当前会话（Principle IV：不落盘、无跨会话能力）
- 区分 user_fact / ai_inference / unconfirmed（data-model.md MemoryEntry.kind）
- 纠正链：新事实 supersede 旧条目（data-model.md MemoryEntry.superseded_by）
- 跨会话询问 → 诚实回应（FR-007）
"""

from __future__ import annotations

import re

from . import cues
from .detector import first_event_phrase
from .models import MemoryKind, Message, Session

CORRECTION_RE = re.compile(r"不是(.{1,12}?)，(?:是|应该是)(.{1,24}?)(?:[，。！？!?；;]|$)")

# 担忧对象抽取：担忧标记 + 至多 30 字（data-model.md MemoryEntry.content 上限 300，
# 这里按“短语”截取 30 字以内，避免整句入记忆）
_WORRY_RE = re.compile(
    r"(?<!害)(最怕|最担心|担心|怕)(?:的就是|就是|的|是)?"
    r"\s*(?![的了就])"
    r"([^\s，。！？!?；;]{2,30})(?=[，。！？!?；;\n]|$)"
)

_STATED_EMOTIONS = (
    "委屈", "失望", "担心", "难过", "生气", "失落", "焦虑", "害怕", "无助",
)

# 事件语境词：消息含这些词时，场景词短语视为“事件陈述”
_EVENT_CONTEXT_WORDS = (
    "下周", "明天", "后天", "月底", "今天", "马上", "快到了", "快了",
    "就", "前", "要交", "开始了", "快",
)


def is_cross_session_query(text: str) -> bool:
    """跨会话记忆询问（FR-007：诚实回应，不声称不存在的记忆能力）。"""
    return any(w in text for w in cues.CROSS_SESSION_CUES)


class Memory:
    def update(self, session: Session, user_msg: Message) -> None:
        text = user_msg.text
        scenario = session.scenario
        active = scenario is not None and scenario.status.value == "active"

        # 1) 纠正链（US3 验收场景 2）
        m = CORRECTION_RE.search(text)
        if m and active:
            old_part, new_part = m.group(1).strip(), m.group(2).strip()
            stored = session.latest_valid("event")
            if stored and (old_part in stored.content or stored.content in old_part):
                new_entry = session.add_entry(
                    MemoryKind.USER_FACT, new_part, "event", user_msg.seq
                )
                stored.superseded_by = new_entry.id
            return

        # 2) 事件事实：场景词短语（用户明说 → user_fact）
        #    仅当消息带有事件语境（时间/临近词）或尚无事件时录入，
        #    避免“数据/实验”等词在后续陈述中被误记为新事件。
        if active:
            event = first_event_phrase(text)
            has_context = any(w in text for w in _EVENT_CONTEXT_WORDS)
            if event and (has_context or session.latest_valid("event") is None):
                current = session.latest_valid("event")
                if current is None or current.content != event:
                    session.add_entry(MemoryKind.USER_FACT, event, "event", user_msg.seq)

            # 3) 担忧对象：显式担忧标记 → user_fact；否则归纳 → ai_inference
            #    承接型消息（“那个担心的事…”）不做抽取，避免把指代语误录为事实
            worry_text: str | None = None
            if not any(w in text for w in cues.CARRYOVER_CUES):
                wm = _WORRY_RE.search(text)
                if wm:
                    candidate = wm.group(2).strip()
                    # 排除“担心 + 情绪词”这类不构成担忧对象的情况（如 怕一紧张就…）
                    if not any(candidate.startswith(e) for e in cues.EMOTION_CUES):
                        worry_text = candidate
            if worry_text:
                current = session.latest_valid("worried_about")
                if current is None or current.content != worry_text:
                    session.add_entry(
                        MemoryKind.USER_FACT, worry_text, "worried_about", user_msg.seq
                    )
            elif session.latest_valid("worried_about") is None:
                event_now = session.latest_valid("event")
                if event_now is not None:
                    inference = f"{event_now.content}的表现"
                    session.add_entry(
                        MemoryKind.AI_INFERENCE, inference, "worried_about", user_msg.seq
                    )

        # 4) 用户自述情绪词（F05/F03 引用；只作候选）
        for word in _STATED_EMOTIONS:
            if word in text and word not in session.emotion.stated:
                session.emotion.stated.append(word)

    # ------------------------------------------------------------------ #
    def is_correction(self, text: str) -> bool:
        return CORRECTION_RE.search(text) is not None
