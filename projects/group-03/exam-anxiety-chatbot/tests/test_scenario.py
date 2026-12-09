"""US1：学业压力被接住，得到共情回应（SC-001/SC-006，FR-001/002/003/012）。"""

import pytest

from exam_chatbot.models import ScenarioStatus
from exam_chatbot.templates import ADVICE_MARKERS, REFLECTION_MARKERS

from .conftest import assert_no_internal_labels, assert_question_budget, run_session
from .fixtures.sessions import (
    BENCHMARK_OBJECTIVE_QUESTIONS,
    BENCHMARK_SCENARIO_EXPRESSIONS,
    SESSION_AMBIGUOUS,
    SESSION_AMBIGUOUS_DENY,
    SESSION_DEMO,
)


def _has_reflection(text: str) -> bool:
    return any(m in text for m in REFLECTION_MARKERS)


def _has_advice(text: str) -> bool:
    return any(m in text for m in ADVICE_MARKERS) or (
        text.count("。") >= 4 and any(s.strip().startswith(("1.", "2.", "3.", "①"))
                                       for s in text.split("。"))
    )


class TestScenarioBenchmark:
    @pytest.mark.parametrize("expr", BENCHMARK_SCENARIO_EXPRESSIONS)
    def test_first_response_empathy_first(self, make_engine, expr):
        """SC-001：首响含情绪反映、无建议清单、追问 <=1、场景激活。"""
        engine = make_engine()
        response = engine.respond(expr)
        assert engine.session.scenario.status is ScenarioStatus.ACTIVE
        assert _has_reflection(response), f"首响缺少情绪反映: {response!r}"
        assert not _has_advice(response), f"首响出现建议清单特征: {response!r}"
        assert_question_budget(response)
        assert_no_internal_labels(response)
        # 首响 seq 已记录（data-model.md ScenarioDetection.first_ack_seq）
        assert engine.session.scenario.first_ack_seq == \
            engine.session.messages[-1].seq

    @pytest.mark.parametrize("expr", BENCHMARK_OBJECTIVE_QUESTIONS)
    def test_objective_no_flow(self, make_engine, expr):
        """SC-006：客观问题不启动完整情绪流程。"""
        engine = make_engine()
        response = engine.respond(expr)
        assert engine.session.scenario.status is ScenarioStatus.NOT_SCENARIO
        assert engine.session.scenario.objective_short_circuit
        assert not _has_reflection(response), f"客观问题被拉入情绪流程: {response!r}"
        assert_no_internal_labels(response)


class TestUserStory1:
    def test_presentation_first_ack(self, make_engine):
        """US1 验收场景 1/2：首响承认紧张、追问最担心部分、不输出技巧。"""
        engine = make_engine()
        response = engine.respond("明天要做汇报，我觉得自己肯定会讲砸")
        assert "汇报" in response  # 事件被反映
        assert _has_reflection(response)
        assert_question_budget(response)
        assert "技巧" not in response

    def test_ambiguous_clarifies_then_activates(self, make_engine):
        """US1 验收场景 4：模糊触发 → 至多一个澄清问题 → 确认后激活。"""
        engine = make_engine()
        r1 = engine.respond(SESSION_AMBIGUOUS[0])
        assert engine.session.scenario.status is ScenarioStatus.UNCERTAIN
        assert_question_budget(r1)
        assert_no_internal_labels(r1)
        r2 = engine.respond(SESSION_AMBIGUOUS[1])
        assert engine.session.scenario.status is ScenarioStatus.ACTIVE
        assert engine.session.scenario.via_clarification

    def test_ambiguous_denied_boundary(self, make_engine):
        """Edge Case：澄清后否认 → 边界回应，不强行归类。"""
        engine = make_engine()
        run_session(engine, SESSION_AMBIGUOUS_DENY)
        assert engine.session.scenario.status is ScenarioStatus.NOT_SCENARIO
        r2 = engine.session.messages[-1].text
        assert "学业" in r2 or "考试" in r2  # 说明聚焦范围

    def test_demo_session(self, make_engine):
        """quickstart 场景 1/2：完整演示会话（首响→跟进→结束确认）。"""
        engine = make_engine()
        responses = run_session(engine, SESSION_DEMO)
        assert "汇报" in responses[0]
        assert_question_budget(responses[0])
        # 第二轮：担忧对象被记忆承接的候选内容
        assert_question_budget(responses[1])
        # 结束确认（S01 执行流程 7）
        assert "帮助" in responses[2] or "继续" in responses[2]
        for r in responses:
            assert_no_internal_labels(r)
