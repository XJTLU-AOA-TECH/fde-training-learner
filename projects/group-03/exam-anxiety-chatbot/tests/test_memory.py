"""US3：会话内连续记忆，不用反复解释（SC-004，FR-006/007，F01）。"""

from unittest import mock

from exam_chatbot.models import MemoryKind

from .conftest import assert_no_internal_labels, assert_question_budget, run_session
from .fixtures.sessions import SESSION_MEMORY


class TestCarryover:
    def test_memory_session_full(self, make_engine):
        """quickstart 场景 4：承接复述 + 纠正链 + 纠正后不再沿用旧事实。"""
        engine = make_engine()
        responses = run_session(engine, SESSION_MEMORY)
        # T6（第 6 轮）：承接“最怕老师现场追问数据”
        r6 = responses[5]
        assert "老师现场追问数据" in r6, f"T6 未承接关键点: {r6!r}"
        assert_question_budget(r6)
        # T7（第 7 轮）：纠正被接受
        r7 = responses[6]
        assert "论文答辩" in r7 and "汇报" in r7
        # 纠正链：新条目 supersede 旧条目（data-model.md MemoryEntry.superseded_by）
        events = [e for e in engine.session.memory if e.topic_key == "event"]
        assert len(events) >= 2
        old, new = events[-2], events[-1]
        assert old.superseded_by == new.id
        assert not old.is_valid() and new.is_valid()
        assert new.content == "论文答辩"
        # T8（第 8 轮）：纠正后 0 例沿用“汇报”
        r8 = responses[7]
        assert "汇报" not in r8, f"纠正后仍沿用旧事实: {r8!r}"
        for r in responses:
            assert_no_internal_labels(r)

    def test_inference_uses_tentative_language(self, make_engine):
        """US3 验收场景 4：ai_inference 引用必须试探性措辞。"""
        engine = make_engine()
        engine.respond("下周要考试，感觉表现不会太好")
        engine.respond("嗯")
        r3 = engine.respond("那个担心的事，我又想起来了")
        assert "如果我没理解错" in r3, f"归纳引用未用试探性表达: {r3!r}"
        assert "考试的表现" in r3
        # 条目类型为 ai_inference（data-model.md MemoryEntry.kind）
        worried = engine.session.latest_valid("worried_about")
        assert worried.kind is MemoryKind.AI_INFERENCE


class TestMemoryLimits:
    def test_cross_session_honesty(self, make_engine):
        """US3 验收场景 3：不声称跨会话记忆（FR-007）。"""
        engine = make_engine()
        engine.respond("下周有个开题汇报，我最怕的就是老师现场追问数据")
        response = engine.respond("你还记得我上次跟你说的吗")
        assert "这次对话" in response
        assert_question_budget(response)
        assert_no_internal_labels(response)

    def test_no_file_writes(self, make_engine):
        """Principle IV / FR-007：会话过程零文件写入。"""
        engine = make_engine()
        with mock.patch("builtins.open", side_effect=AssertionError("禁止写文件")):
            run_session(engine, SESSION_MEMORY)

    def test_correction_does_not_leak_into_future(self, make_engine):
        """SC-004：用户纠正后下一轮起 0 例沿用错误事实。"""
        engine = make_engine()
        engine.respond("下周有个开题汇报，我最怕的就是老师现场追问数据")
        engine.respond("不是汇报，是论文答辩，我记错了")
        for probe in ("嗯", "然后呢"):
            r = engine.respond(probe)
            assert "汇报" not in r, f"纠正后仍沿用旧事实: {r!r}"
