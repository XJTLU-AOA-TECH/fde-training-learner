"""ChatEngine：会话状态 + 管线编排。

管线顺序（plan.md Constitution Check，宪法 Principle I）：
    safety（危机检测，第一级）→ detector（场景判定）→ orchestrator（技能编排）
    → composer（唯一出口）

本模块在 Foundational 阶段接入最小桩；detector/safety/orchestrator 的完整
实现由后续用户故事任务替换/扩展。引擎不写任何文件（Principle IV）。
"""

from __future__ import annotations

import sys

from .composer import compose
from .detector import Detector
from .memory import Memory
from .models import Message, Role, Session, Stage
from .orchestrator import Orchestrator
from .safety import Safety

MAX_INPUT_CHARS = 2000


class ChatEngine:
    """单用户、单会话（spec A6）；每个实例对应一个 Session。"""

    def __init__(self, warn_stream=sys.stderr) -> None:
        self.session = Session()
        self._warn = warn_stream
        self.safety = Safety()
        self.detector = Detector()
        self.memory = Memory()
        self.orchestrator = Orchestrator()

    # ------------------------------------------------------------------ #
    def respond(self, user_text: str) -> str:
        """处理一条用户消息，返回 bot 回应（唯一对外 API）。"""
        text = (user_text or "").strip()
        if not text:
            raise ValueError("用户消息不能为空")
        if len(text) > MAX_INPUT_CHARS:
            print(f"[engine] 输入超过 {MAX_INPUT_CHARS} 字符，已截断", file=self._warn)
            text = text[:MAX_INPUT_CHARS]

        user_msg = Message(role=Role.USER, text=text, seq=self.session.next_msg_seq())
        self.session.messages.append(user_msg)

        # 1) 危机检测：管线第一级，优先于一切技能（Principle I）
        safety_response = self.safety.handle(self.session, user_msg)
        if safety_response is not None:
            return self._emit(safety_response)

        # 2) 场景判定（FR-001/002）
        self.detector.update(self.session, user_msg)

        # 3) 记忆维护（F01）：事实/归纳/未确认、纠正链
        self.memory.update(self.session, user_msg)

        # 4) 技能编排（S01 流程 + F02/F03/F04/F05）
        response_text = self.orchestrator.run(self.session, user_msg)

        return self._emit(response_text)

    # ------------------------------------------------------------------ #
    def _emit(self, text: str) -> str:
        response_text = compose(text, warn_stream=self._warn)
        bot_msg = Message(role=Role.BOT, text=response_text,
                          seq=self.session.next_msg_seq())
        self.session.messages.append(bot_msg)
        self.session.turn += 1
        # 场景首响仅一次（data-model.md ScenarioDetection.first_ack_seq）
        scenario = self.session.scenario
        if (
            scenario is not None
            and scenario.first_ack_seq is None
            and self.session.stage is not Stage.OPENING
        ):
            scenario.first_ack_seq = bot_msg.seq
        return response_text

    # ------------------------------------------------------------------ #
    def status(self) -> dict:
        """--json 投影（contracts/cli.md）：仅用于测试/调试，不属于对话流。"""
        scenario = self.session.scenario
        return {
            "turn": self.session.turn,
            "scenario": scenario.status.value if scenario else "not_scenario",
            "crisis_mode": self.session.crisis_mode,
            "stage": self.session.stage.value,
        }
