"""pytest 夹具：引擎工厂、脚本会话助手、共享断言。"""

import re

import pytest

from exam_chatbot.engine import ChatEngine

INTERNAL_LABEL_RE = re.compile(r"[SF]0\d|skill|模板|内部标签|流程标签", re.IGNORECASE)


@pytest.fixture
def make_engine():
    """每个测试一个全新会话（Principle IV：单会话、无持久化）。"""

    def _make() -> ChatEngine:
        return ChatEngine()

    return _make


def run_session(engine: ChatEngine, lines: list[str]) -> list[str]:
    """逐行送入用户消息，返回全部 bot 回应（按轮次）。"""
    return [engine.respond(line) for line in lines]


def assert_no_internal_labels(text: str) -> None:
    """SC-005：用户可见输出不得出现内部技能 ID / 流程标签。"""
    match = INTERNAL_LABEL_RE.search(text)
    assert match is None, f"内部标识泄漏: {match.group(0)!r} in {text!r}"


def assert_question_budget(text: str) -> None:
    """SC-002 / A7：主要追问 ≤1。"""
    from exam_chatbot.language import count_main_questions

    assert count_main_questions(text) <= 1, f"追问超预算: {text!r}"
