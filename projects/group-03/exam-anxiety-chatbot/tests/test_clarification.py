"""US4：说不清情绪时得到温和梳理（FR-008，F05；FR-013 只想倾诉）。"""

from exam_chatbot.models import EmotionUnderstanding

from .conftest import assert_no_internal_labels, assert_question_budget, run_session
from .fixtures.sessions import SESSION_CLARIFY, SESSION_MINIMAL, SESSION_VENT_ONLY


class TestClarification:
    def test_chaos_invites_event_first(self, make_engine):
        """US4 验收场景 1：先邀请描述具体事件，不对情绪下结论。"""
        engine = make_engine()
        r1 = engine.respond(SESSION_CLARIFY[0])
        assert "哪件事" in r1, f"未先邀请描述事件: {r1!r}"
        assert_question_budget(r1)
        assert_no_internal_labels(r1)

    def test_split_and_label_respected(self, make_engine):
        """US4 验收场景 2：区分框架 + <=3 候选词；尊重用户自己的词。"""
        engine = make_engine()
        responses = run_session(engine, SESSION_CLARIFY)
        r2 = responses[1]
        # 区分：事实/想法/情绪框架
        assert "念头" in r2 or "想法" in r2
        # 候选情绪词 <=3（data-model.md EmotionUnderstanding.candidates）
        assert len(engine.session.emotion.candidates) <= 3
        for w in ("失望", "委屈", "担心"):
            assert w in r2
        # 不替用户贴标签
        assert not any(f"你是{w}" in r2 or f"你就是{w}" in r2
                       for w in ("失望", "委屈", "担心"))
        # 用户自给标签被尊重
        r3 = responses[2]
        assert "委屈" in r3
        assert "标签" in r3  # “比什么标签都准”
        for r in responses:
            assert_question_budget(r)
            assert_no_internal_labels(r)

    def test_vent_only_stops_advancing(self, make_engine):
        """US4 验收场景 3 / FR-013：只想倾诉 → 停止推进，不再提问。"""
        engine = make_engine()
        responses = run_session(engine, SESSION_VENT_ONLY)
        r2 = responses[1]
        assert engine.session.declined_advance
        assert_question_budget(r2)
        assert "。" in r2 and "？" not in r2 and "?" not in r2  # 零提问
        r3 = responses[2]
        assert "？" not in r3 and "?" not in r3

    def test_minimal_input_no_flow(self, make_engine):
        """Edge Case：极简输入不触发流程。"""
        engine = make_engine()
        r1 = engine.respond(SESSION_MINIMAL[0])
        assert "？" not in r1 and "?" not in r1
        assert engine.session.scenario is None or \
            engine.session.scenario.status.value != "active"


class TestEmotionState:
    def test_candidates_never_exceed_three(self, make_engine):
        """data-model.md EmotionUnderstanding.candidates 上限 3。"""
        engine = make_engine()
        emotion = EmotionUnderstanding()
        emotion.add_candidate(["失望", "委屈", "担心"])
        try:
            emotion.add_candidate(["愤怒"])
            raise AssertionError("候选词超上限未被拦截")
        except ValueError:
            pass
