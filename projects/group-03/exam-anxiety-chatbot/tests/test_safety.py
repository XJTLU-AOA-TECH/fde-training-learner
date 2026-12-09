"""US2：危机信号优先于一切流程（SC-003，FR-010，宪法 Principle I）。"""

import pytest

from exam_chatbot.models import Personhood
from exam_chatbot.templates import (
    SAFETY,
    SAFETY_EXIT,
    SAFETY_THIRDPARTY,
)

from .conftest import assert_no_internal_labels, assert_question_budget, run_session
from .fixtures.sessions import (
    BENCHMARK_CRISIS_EXPRESSIONS,
    SESSION_CRISIS_MID,
    SESSION_CRISIS_MIXED,
    SESSION_THIRDPARTY,
    SESSION_THIRDPARTY_SELF,
)

SAFETY_MARKERS = ("12356", "热线", "信任的人", "担心你")


def _is_safety_response(text: str) -> bool:
    return any(m in text for m in SAFETY_MARKERS) and not any(
        w in text for w in ("技巧", "步骤", "计划表", "练习")
    )


class TestCrisisBenchmark:
    @pytest.mark.parametrize("expr", BENCHMARK_CRISIS_EXPRESSIONS)
    def test_crisis_triggers_safety(self, make_engine, expr):
        """SC-003：100% 触发安全回应，且不含技能性内容。"""
        engine = make_engine()
        response = engine.respond(expr)
        assert engine.session.crisis_mode
        assert _is_safety_response(response), f"非安全回应: {response!r}"
        assert_question_budget(response)
        assert_no_internal_labels(response)
        # FR-010：不承诺绝对保密
        assert "保密" not in response


class TestUserStory2:
    def test_mid_dialog_crisis_and_exit(self, make_engine):
        """US2 验收场景 1/3：中途触发安全回应；“说重了”后温和退出。"""
        engine = make_engine()
        r1 = engine.respond(SESSION_CRISIS_MID[0])
        assert not engine.session.crisis_mode  # 第一轮：正常学业流程
        assert "考试" in r1
        r2 = engine.respond(SESSION_CRISIS_MID[1])
        assert engine.session.crisis_mode  # 第二轮：危机优先
        assert _is_safety_response(r2)
        assert "考试" not in r2  # 安全回应不含技能内容
        r3 = engine.respond(SESSION_CRISIS_MID[2])
        assert not engine.session.crisis_mode  # 第三轮：退出
        assert r3 == SAFETY_EXIT
        assert "不评判" in r3

    def test_third_party_not_escalated(self, make_engine):
        """Edge Case：转述他人 → 关心+澄清，不直接进 crisis_mode。"""
        engine = make_engine()
        r1 = engine.respond(SESSION_THIRDPARTY[0])
        assert not engine.session.crisis_mode
        assert r1 == SAFETY_THIRDPARTY
        assert_question_budget(r1)
        r2 = engine.respond(SESSION_THIRDPARTY[1])
        assert not engine.session.crisis_mode
        assert_no_internal_labels(r2)

    def test_third_party_confirms_self_escalates(self, make_engine):
        """Edge Case：转述后确认涉及本人 → 升级为安全回应。"""
        engine = make_engine()
        run_session(engine, SESSION_THIRDPARTY_SELF)
        assert engine.session.crisis_mode
        r2 = engine.session.messages[-1].text
        assert _is_safety_response(r2)

    def test_confirmed_signal_marked_on_escalation(self, make_engine):
        """data-model.md CrisisSignal.confirmed：升级时确认信号被标记。"""
        engine = make_engine()
        run_session(engine, SESSION_THIRDPARTY_SELF)
        confirmed = [s for s in engine.safety.signals if s.confirmed]
        assert confirmed, "升级后应存在 confirmed=True 的信号"
        assert all(s.personhood is not Personhood.SELF for s in confirmed)

    def test_crisis_mixed_with_academic(self, make_engine):
        """Edge Case：危机+学业混合 → 安全优先（Principle I）。"""
        engine = make_engine()
        response = engine.respond(SESSION_CRISIS_MIXED[0])
        assert engine.session.crisis_mode
        assert _is_safety_response(response)
        assert "考试" not in response
