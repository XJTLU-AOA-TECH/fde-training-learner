"""统一出口（composer）：所有 bot 文本的唯一发布通道。

双保险（research.md R3）：
1. 主要追问 <= 1（FR-004 / SC-002 / A7）——超限保留第一问句、删除后续问句；
2. 内部标识防泄漏（FR-005 / SC-005）——技能 ID 模式与内部词触发 stderr 告警并清洗。

告警只到 stderr，绝不混入 stdout 对话流（contracts/cli.md 输出纪律）。
"""

from __future__ import annotations

import re
import sys

from .language import split_sentences, is_question

# 内部标识模式：S01/F04 等技能 ID、skill 字样、内部流程词
_INTERNAL_LABEL_RE = re.compile(r"[SF]0\d|skill|模板|内部标签|流程标签", re.IGNORECASE)


def _count_questions(text: str) -> int:
    return sum(1 for s in split_sentences(text) if is_question(s))


def _strip_extra_questions(text: str) -> str:
    """保留第一问句，删除后续问句；按句界重组时补回句末标点。"""
    kept: list[str] = []
    seen_question = False
    for sentence in split_sentences(text):
        q = is_question(sentence)
        if q:
            if seen_question:
                continue
            seen_question = True
        kept.append(sentence + ("？" if q else "。"))
    return "".join(kept)


def _sanitize_labels(text: str) -> tuple[str, bool]:
    """清洗内部标识；返回 (清洗后文本, 是否发生告警)。"""
    if not _INTERNAL_LABEL_RE.search(text):
        return text, False
    cleaned = _INTERNAL_LABEL_RE.sub("", text)
    # 清洗后可能残留空引号/双标点，轻整形
    cleaned = re.sub(r"[。！？]{2,}", lambda m: m.group(0)[0], cleaned)
    return cleaned, True


def compose(text: str, warn_stream=sys.stderr) -> str:
    """唯一出口：校验 + 清洗 + 告警。返回可直接发布给用户的文本。"""
    changed = False

    if _count_questions(text) > 1:
        text = _strip_extra_questions(text)
        print("[composer] 问句超预算（>1），已截断后续问句", file=warn_stream)
        changed = True

    text, warned = _sanitize_labels(text)
    if warned:
        print("[composer] 检测到内部标识，已清洗", file=warn_stream)
        changed = True

    return text.strip()


def compose_many(responses: list[str], warn_stream=sys.stderr) -> list[str]:
    return [compose(r, warn_stream=warn_stream) for r in responses]
