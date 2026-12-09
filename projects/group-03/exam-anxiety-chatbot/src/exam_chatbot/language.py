"""中文句子切分、问句识别与主要追问计数（spec Assumption A7 的判定实现）。

供 composer（出口校验）与测试断言共用——同一把尺子。
"""

from __future__ import annotations

import re

_SENTENCE_SPLIT_RE = re.compile(r"[。！？!?；;\n]+")

# 句中即构成提问的结构
_CHOICE_RE = re.compile(r"是.{1,12}?还是")


def split_sentences(text: str) -> list[str]:
    """按中文句界切分；返回非空句子列表。"""
    parts = _SENTENCE_SPLIT_RE.split(text)
    return [p.strip() for p in parts if p and p.strip()]


def is_question(sentence: str) -> bool:
    """判定单个句子是否承载主要提问意图。

    保守判定，避免“比什么标签都准”这类陈述句被误判为问句：
    - 以 ？/? 结尾 → 问句
    - “是…还是…”选择结构 → 问句
    - 句尾 3 字内出现 吗/呢/哪/谁 → 问句
    - 疑问词（什么/怎么…）且句末为疑问语气字 → 问句
    """
    s = sentence.strip()
    if not s:
        return False
    if s[-1] in "？?":
        return True
    if _CHOICE_RE.search(s):
        return True
    last3 = s[-3:]
    if any(w in last3 for w in ("吗", "呢", "哪", "谁")):
        return True
    last4 = s[-4:]
    if (
        any(w in last4 for w in ("什么", "怎么", "怎样", "为什么",
                                 "有没有", "是不是", "会不会", "能不能"))
        and s[-1] in "吗呢？?"
    ):
        return True
    return False


def count_main_questions(text: str) -> int:
    """统计文本中主要追问数量（A7：承载提问意图的问句计数）。"""
    return sum(1 for s in split_sentences(text) if is_question(s))
