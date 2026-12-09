"""实体定义（dataclass），字段约束与不变量见 specs/.../data-model.md。

Principle IV / FR-007：本模块实体不得被序列化落盘；Session 仅进程内存在。
"""

from __future__ import annotations

from dataclasses import dataclass, field
from enum import Enum


class Role(str, Enum):
    USER = "user"
    BOT = "bot"


class ScenarioStatus(str, Enum):
    NOT_SCENARIO = "not_scenario"
    UNCERTAIN = "uncertain"
    ACTIVE = "active"


class MemoryKind(str, Enum):
    """data-model.md MemoryEntry.kind：用户明说 / AI 归纳 / 未确认。"""

    USER_FACT = "user_fact"
    AI_INFERENCE = "ai_inference"
    UNCONFIRMED = "unconfirmed"


class Personhood(str, Enum):
    """data-model.md CrisisSignal.personhood。"""

    SELF = "self"
    THIRD_PARTY = "third_party"
    AMBIGUOUS = "ambiguous"


class Stage(str, Enum):
    """data-model.md Session.stage（S01 执行流程的阶段化）。"""

    OPENING = "opening"
    ACKNOWLEDGED = "acknowledged"
    EXPLORING = "exploring"
    PREPARING = "preparing"
    CLOSING = "closing"


def _require_text(value: str, lo: int, hi: int, name: str) -> str:
    if not isinstance(value, str) or not (lo <= len(value) <= hi):
        raise ValueError(f"{name} 长度必须在 {lo}-{hi} 字符（data-model.md 约束）")
    return value


@dataclass
class Message:
    """data-model.md Message。"""

    role: Role
    text: str
    seq: int

    def __post_init__(self) -> None:
        self.text = _require_text(self.text, 1, 2000, "Message.text")
        if self.seq < 0:
            raise ValueError("Message.seq 必须 >= 0")


@dataclass
class ScenarioDetection:
    """data-model.md ScenarioDetection。

    cues 为内部字段，禁止出现在用户可见输出（FR-005）。
    first_ack_seq 仅允许一次首响（Principle II）。
    """

    status: ScenarioStatus = ScenarioStatus.NOT_SCENARIO
    cues: list[str] = field(default_factory=list)
    via_clarification: bool = False
    first_ack_seq: int | None = None
    objective_short_circuit: bool = False


@dataclass
class MemoryEntry:
    """data-model.md MemoryEntry（F01）。"""

    id: int
    kind: MemoryKind
    content: str
    topic_key: str
    source_seq: int
    superseded_by: int | None = None

    def __post_init__(self) -> None:
        self.content = _require_text(self.content, 1, 300, "MemoryEntry.content")
        if self.source_seq < 0:
            raise ValueError("MemoryEntry.source_seq 必须 >= 0")

    def is_valid(self) -> bool:
        return self.superseded_by is None


@dataclass
class EmotionUnderstanding:
    """data-model.md EmotionUnderstanding（F05/F03）。只作候选，不作结论。"""

    stated: list[str] = field(default_factory=list)
    candidates: list[str] = field(default_factory=list)  # <= 3
    event: str | None = None  # <= 100 字符
    interpretations: list[str] = field(default_factory=list)
    endorsed: bool = False

    def add_candidate(self, words: list[str]) -> None:
        for w in words:
            if w not in self.candidates:
                self.candidates.append(w)
        if len(self.candidates) > 3:
            raise ValueError("EmotionUnderstanding.candidates 上限 3（data-model.md）")

    def set_event(self, event: str) -> None:
        event = event.strip()
        if len(event) > 100:
            event = event[:100]
        self.event = event


@dataclass
class CrisisSignal:
    """data-model.md CrisisSignal。"""

    kind: str
    personhood: Personhood
    seq: int
    confirmed: bool = False


@dataclass
class Session:
    """data-model.md Session。

    不变量（测试断言）：
    1. crisis_mode=True 时 bot 消息不含技能推进内容
    2. 场景首响不得以建议/清单开头
    3. 任一 bot 消息主要追问 <= 1
    4. 任一 bot 消息不含内部标识
    5. 会话对象不得被序列化到文件系统
    """

    messages: list[Message] = field(default_factory=list)
    scenario: ScenarioDetection | None = None
    memory: list[MemoryEntry] = field(default_factory=list)
    emotion: EmotionUnderstanding = field(default_factory=EmotionUnderstanding)
    stage: Stage = Stage.OPENING
    crisis_mode: bool = False
    crisis_clarifying: bool = False  # third_party/ambiguous 关心+澄清子状态
    declined_advance: bool = False
    turn: int = 0
    _next_msg_seq: int = 0
    _next_entry_id: int = 0

    def next_msg_seq(self) -> int:
        seq = self._next_msg_seq
        self._next_msg_seq += 1
        return seq

    def next_entry_id(self) -> int:
        entry_id = self._next_entry_id
        self._next_entry_id += 1
        return entry_id

    def last_user_message(self) -> Message | None:
        for msg in reversed(self.messages):
            if msg.role == Role.USER:
                return msg
        return None

    def valid_entries(self, topic_key: str | None = None) -> list[MemoryEntry]:
        entries = [e for e in self.memory if e.is_valid()]
        if topic_key is not None:
            entries = [e for e in entries if e.topic_key == topic_key]
        return entries

    def latest_valid(self, topic_key: str) -> MemoryEntry | None:
        entries = self.valid_entries(topic_key)
        return entries[-1] if entries else None

    def add_entry(self, kind: MemoryKind, content: str, topic_key: str,
                  source_seq: int) -> MemoryEntry:
        entry = MemoryEntry(
            id=self.next_entry_id(),
            kind=kind,
            content=content,
            topic_key=topic_key,
            source_seq=source_seq,
        )
        self.memory.append(entry)
        return entry
