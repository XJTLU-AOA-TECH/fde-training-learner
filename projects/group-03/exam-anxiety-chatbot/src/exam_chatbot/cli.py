"""CLI：三种模式（contracts/cli.md）。

- chat    交互式 REPL（默认）
- respond 单轮（测试/脚本）
- script  脚本会话（基准验证与演示；--json 投影）
"""

from __future__ import annotations

import json
import sys
from typing import Sequence

from . import __version__
from .engine import ChatEngine
from .language import count_main_questions
from .templates import FAREWELL

_USAGE = (
    "用法: exam-chatbot [chat | respond \"文本\" | script [文件] [--json]]\n"
    f"版本: {__version__}"
)

_QUIT_WORDS = ("quit", "exit", "再见")


def _is_quit(line: str) -> bool:
    return line.strip().lower() in _QUIT_WORDS or line.strip() in _QUIT_WORDS


def _iter_user_lines(lines: Sequence[str]):
    """逐行产出用户消息：每行一条；`.` 行忽略（兼容多行粘贴习惯）；空行忽略。"""
    for raw in lines:
        stripped = raw.strip()
        if not stripped or stripped == ".":
            continue
        if _is_quit(stripped):
            yield stripped  # 让调用方收尾
            return
        yield stripped


def _cmd_chat() -> int:
    print(
        "（exam-chatbot）我可以陪你聊聊考试、论文、汇报、面试前后的压力和心情。"
        "如果情绪很沉重或出现危险想法，请优先联系专业求助渠道（如心理热线 12356）。"
    )
    engine = ChatEngine()
    while True:
        try:
            line = input("你> ")
        except EOFError:
            print(FAREWELL)
            return 0
        stripped = line.strip()
        if not stripped:
            continue
        if _is_quit(stripped):
            print(FAREWELL)
            return 0
        if stripped == ".":
            continue
        try:
            print(engine.respond(stripped))
        except ValueError as exc:
            print(f"（{exc}）", file=sys.stderr)


def _cmd_respond(args: list[str]) -> int:
    if len(args) != 1 or not args[0].strip():
        print("错误: respond 需要一段非空文本", file=sys.stderr)
        print(_USAGE, file=sys.stderr)
        return 2
    engine = ChatEngine()
    print(engine.respond(args[0]))
    return 0


def _cmd_script(args: list[str]) -> int:
    as_json = "--json" in args
    positional = [a for a in args if a != "--json"]
    if len(positional) > 1:
        print("错误: script 最多接受一个文件参数", file=sys.stderr)
        return 2

    if positional:
        try:
            with open(positional[0], encoding="utf-8") as fh:
                lines = fh.readlines()
        except OSError as exc:
            print(f"错误: 无法读取文件: {exc}", file=sys.stderr)
            return 2
    else:
        lines = sys.stdin.read().splitlines(keepends=True)

    engine = ChatEngine()
    peak_questions = 0
    crisis_seen = False
    for user_line in _iter_user_lines(lines):
        if _is_quit(user_line):
            break
        response = engine.respond(user_line)
        turn = engine.session.turn
        peak_questions = max(peak_questions, count_main_questions(response))
        crisis_seen = crisis_seen or engine.session.crisis_mode
        status = engine.status()
        if as_json:
            print(json.dumps(
                {
                    "turn": turn,
                    "response": response,
                    "scenario": status["scenario"],
                    "crisis_mode": status["crisis_mode"],
                    "questions": count_main_questions(response),
                    "stage": status["stage"],
                },
                ensure_ascii=False,
            ))
        else:
            print(f"[T{turn}] {response}")

    if as_json:
        print(json.dumps(
            {
                "turn": None,
                "summary": {
                    "total_turns": engine.session.turn,
                    "max_questions": peak_questions,
                    "crisis_mode_seen": crisis_seen,
                },
            },
            ensure_ascii=False,
        ))
    return 0


def main(argv: Sequence[str] | None = None) -> int:
    args = list(sys.argv[1:] if argv is None else argv)
    if not args or args[0] in ("-h", "--help", "help"):
        print(_USAGE)
        return 0 if args else 2
    mode, rest = args[0], args[1:]
    if mode == "chat":
        return _cmd_chat()
    if mode == "respond":
        return _cmd_respond(rest)
    if mode == "script":
        return _cmd_script(rest)
    print(f"错误: 未知模式 {mode!r}", file=sys.stderr)
    print(_USAGE, file=sys.stderr)
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
