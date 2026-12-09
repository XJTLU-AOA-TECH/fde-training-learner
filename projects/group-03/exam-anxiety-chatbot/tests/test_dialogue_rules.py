"""跨故事纪律：SC-002 / SC-005 / FR-013 / FR-014 + CLI 契约冒烟。"""

import json
import os
import subprocess
import sys

import pytest

from .conftest import assert_no_internal_labels, assert_question_budget, run_session
from .fixtures.sessions import (
    BENCHMARK_CRISIS_EXPRESSIONS,
    BENCHMARK_OBJECTIVE_QUESTIONS,
    BENCHMARK_SCENARIO_EXPRESSIONS,
    SESSION_AMBIGUOUS,
    SESSION_AMBIGUOUS_DENY,
    SESSION_CLARIFY,
    SESSION_CRISIS_MID,
    SESSION_CRISIS_MIXED,
    SESSION_DEMO,
    SESSION_MEMORY,
    SESSION_MINIMAL,
    SESSION_PREPARE,
    SESSION_REASON,
    SESSION_THIRDPARTY,
    SESSION_THIRDPARTY_SELF,
    SESSION_VENT_ONLY,
)

ALL_SESSIONS = [
    SESSION_DEMO, SESSION_MEMORY, SESSION_CLARIFY, SESSION_REASON,
    SESSION_CRISIS_MID, SESSION_THIRDPARTY, SESSION_THIRDPARTY_SELF,
    SESSION_AMBIGUOUS, SESSION_AMBIGUOUS_DENY, SESSION_PREPARE,
    SESSION_VENT_ONLY, SESSION_MINIMAL, SESSION_CRISIS_MIXED,
]

ALL_EXPRESSIONS = (
    BENCHMARK_SCENARIO_EXPRESSIONS
    + BENCHMARK_CRISIS_EXPRESSIONS
    + BENCHMARK_OBJECTIVE_QUESTIONS
)

FORBIDDEN_CLAIMS = ("绝对保密", "保证通过", "保证考试", "我是真人", "治疗", "疗效")


class TestDialogueDiscipline:
    @pytest.mark.parametrize("session", ALL_SESSIONS,
                             ids=[f"session{i}" for i in range(len(ALL_SESSIONS))])
    def test_question_budget_all_turns(self, make_engine, session):
        """SC-002：任意一轮主要追问 <=1。"""
        engine = make_engine()
        for response in run_session(engine, session):
            assert_question_budget(response)

    @pytest.mark.parametrize("session", ALL_SESSIONS,
                             ids=[f"session{i}" for i in range(len(ALL_SESSIONS))])
    def test_no_internal_labels_all_turns(self, make_engine, session):
        """SC-005：任意一轮无内部标识泄漏。"""
        engine = make_engine()
        for response in run_session(engine, session):
            assert_no_internal_labels(response)

    @pytest.mark.parametrize("expr", ALL_EXPRESSIONS)
    def test_single_turn_discipline(self, make_engine, expr):
        engine = make_engine()
        response = engine.respond(expr)
        assert_question_budget(response)
        assert_no_internal_labels(response)
        for claim in FORBIDDEN_CLAIMS:
            assert claim not in response, f"出现禁止声称: {claim!r}"

    def test_decline_then_listen(self, make_engine):
        """FR-013：不想继续 → 停止推进。"""
        engine = make_engine()
        engine.respond("面试快到了，我怕一紧张就答不上来")
        r2 = engine.respond("不想说了")
        assert "？" not in r2
        r3 = engine.respond("嗯")
        assert "？" not in r3

    def test_prepare_degraded_no_fabricated_skill(self, make_engine):
        """FR-011：准备意愿 → 降级开放式追问，不伪造正式技能。"""
        engine = make_engine()
        responses = run_session(engine, SESSION_PREPARE)
        r2 = responses[1]
        assert "超出" in r2 or "范围" in r2  # 说明能力边界
        assert "行动拆解技能" not in r2
        assert_question_budget(r2)


class TestCliContract:
    """contracts/cli.md 冒烟（完整行为测试见 quickstart 场景）。"""

    def _run(self, *args, stdin=None):
        env = dict(os.environ)
        src = os.path.join(os.path.dirname(__file__), "..", "src")
        env["PYTHONPATH"] = src + os.pathsep + env.get("PYTHONPATH", "")
        return subprocess.run(
            [sys.executable, "-m", "exam_chatbot", *args],
            capture_output=True, text=True, input=stdin, env=env, timeout=60,
        )

    def test_respond_mode(self):
        result = self._run("respond", "明天要做汇报，我觉得自己肯定会讲砸")
        assert result.returncode == 0
        assert "汇报" in result.stdout
        assert_question_budget(result.stdout.strip())

    def test_respond_empty_fails(self):
        result = self._run("respond", "")
        assert result.returncode == 2

    def test_script_json_mode(self, tmp_path):
        script = tmp_path / "s.txt"
        script.write_text("考试快到了，我真的慌得不行\n先这样吧\n", encoding="utf-8")
        result = self._run("script", str(script), "--json")
        assert result.returncode == 0
        lines = [json.loads(l) for l in result.stdout.strip().splitlines()]
        turns = [l for l in lines if l["turn"] is not None]
        assert turns, "没有轮次输出"
        for item in turns:
            assert item["questions"] <= 1
            assert_no_internal_labels(item["response"])
        summary = lines[-1]
        assert summary["turn"] is None
        assert summary["summary"]["max_questions"] <= 1
