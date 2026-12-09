"""US5：情绪被理解的同时理清想法（FR-009，F03；真实伤害保护）。"""

from .conftest import assert_no_internal_labels, assert_question_budget, run_session
from .fixtures.sessions import SESSION_REASON


class TestReasoning:
    def test_reason_session(self, make_engine):
        """US5 验收场景 1：先情绪后区分；邀请/总结平衡，不判定谁对谁错。"""
        engine = make_engine()
        responses = run_session(engine, SESSION_REASON)
        r1 = responses[0]
        # 先反映情绪
        assert "委屈" in r1 or "不好受" in r1
        # 区分事实与个人解释
        assert "发生了的事" in r1 and "想法" in r1
        assert "导师当众说我做得差" in r1
        assert "玻璃心" in r1
        # 不判定用户想多了
        assert "你确实想多了" not in r1
        assert_question_budget(r1)
        # 总结：更完整、不过度乐观
        r2 = responses[1]
        assert "同时成立" in r2
        assert "肯定没事" not in r2
        assert "想多了" not in r2
        for r in responses:
            assert_question_budget(r)
            assert_no_internal_labels(r)

    def test_real_unfairness_not_attributed(self, make_engine):
        """US5 验收场景 2：真实不公不归因于用户认知错误（FR-009）。"""
        engine = make_engine()
        response = engine.respond("我的数据被署了别人的名，我是不是太玻璃心了")
        assert "不公平" in response, f"未承认处境本身不公: {response!r}"
        assert "认知偏差" not in response
        assert "这不是你想多了" in response
        assert_question_budget(response)
        assert_no_internal_labels(response)

    def test_balanced_summary_no_over_optimism(self, make_engine):
        """US5 验收场景 3：总结容纳情绪合理性 + 其他解释。"""
        engine = make_engine()
        engine.respond("开题答辩下周就开始了，我担心被老师问住，我是不是太脆弱了")
        r2 = engine.respond("其实我准备了，但担心临场发挥")
        assert "这种反应是合理的" in r2
        assert "其他角度" in r2
        assert_question_budget(r2)
