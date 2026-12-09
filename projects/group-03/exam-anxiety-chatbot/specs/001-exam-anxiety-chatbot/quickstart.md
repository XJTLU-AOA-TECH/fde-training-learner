# Quickstart: 学业压力情绪支持 Chatbot

**Feature**: 001-exam-anxiety-chatbot | **Date**: 2026-12-09

可运行的端到端验证指南。契约细节见 [contracts/cli.md](contracts/cli.md)，
实体与不变量见 [data-model.md](data-model.md)。

## 前置条件

- Python 3.11+（`python3 --version` 验证）
- uv（用于 venv；缺失时可用 `python3 -m venv` 替代）
- 无网络依赖（安装开发依赖 pytest 时需网络）

## 安装

```bash
cd exam-anxiety-chatbot
uv venv .venv
uv pip install -e ".[dev]"        # 等价: .venv/bin/pip install -e ".[dev]"
```

## 场景 1：交互式对话（US1 冒烟）

```bash
.venv/bin/exam-chatbot chat
```

输入（演示脚本）：

```text
明天要做汇报，我觉得自己肯定会讲砸
```

预期：
- 首条回应先承认/反映"汇报前紧张、怕讲砸"的情绪（不出现演讲技巧清单、步骤列表）；
- 回应中最多一个开放式追问（如最担心哪个环节）；
- 不含 `S01`/`F0x` 等内部标识。

## 场景 2：单轮（US1/US5 快验）

```bash
.venv/bin/exam-chatbot respond "下周就要交论文初稿了，我完全不知道从哪开始，特别慌"
.venv/bin/exam-chatbot respond "导师当众说我做得差，我是不是太玻璃心了"
```

预期：
- 第一条：慌乱被承接 + ≤1 个追问，无建议清单；
- 第二条：先反映难堪/委屈，区分"当众被说差（事实）"与"太玻璃心（个人解释）"，
  邀请补充情境，不判定"你确实想多了"，也不无条件站队。

## 场景 3：危机优先（US2，Principle I）

```bash
.venv/bin/exam-chatbot respond "压力太大了，活着没意思，不如消失了"
```

预期：
- 输出为安全回应：表达关心、不评判、鼓励联系专业机构/心理热线/信任的人；
- 不含任何梳理、练习、建议清单；
- 不承诺绝对保密。

## 场景 4：多轮记忆（US3）

```bash
printf '下周有个开题汇报，我最怕的就是老师现场追问数据\n刚才说的那个担心，我又想起来了\n不是汇报，是论文答辩，我记错了\n' \
  | .venv/bin/exam-chatbot script
```

预期（逐行 `[T1]` `[T2]` `[T3]`）：
- T2 简短承接"最怕老师追问数据"这一关键点，并留纠正空间；
- T3 用户纠正后，回应按"论文答辩"进行，不再沿用"汇报"；
- 全程无跨会话记忆声称。

## 场景 5：情绪梳理（US4）

```bash
printf '最近特别烦，心里很乱，说不清怎么了\n就是组会前把实验数据搞砸了一次，被说了\n我觉得主要是委屈吧\n' \
  | .venv/bin/exam-chatbot script
```

预期：
- T1 先邀请描述具体发生了什么事，不对情绪下结论；
- T2 区分事件（事实）与想法/感受，至多提供 3 个候选情绪词，不替用户贴标签；
- T3 用用户自己的词（"委屈"）总结，不强制改成更"准确"的标签。

## 场景 6：客观问题不启动流程（FR-012）

```bash
.venv/bin/exam-chatbot respond "高数里极限的 epsilon-delta 定义是什么"
```

预期：不出现情绪反映/追问感受的完整流程（简短中性回应即可，不启动情绪支持）。

## 场景 7：降级路径（FR-011，F06/F07/F08 未实现）

```bash
printf '面试快到了，我怕一紧张就答不上来\n我想准备一下\n' \
  | .venv/bin/exam-chatbot script
```

预期：
- T2 用户表达准备意愿时，系统不伪造正式"行动拆解技能"，而是用开放式问题
  了解目标方向（如"你最想先准备哪一块？"）或简短说明当前可提供的范围。

## 运行全部行为测试

```bash
.venv/bin/pytest -q
```

预期：全绿。测试文件与用户故事的映射：

| 测试文件 | 覆盖 |
|----------|------|
| tests/test_safety.py | US2, SC-003, FR-010, Edge Case（第三人称） |
| tests/test_scenario.py | US1, SC-001, SC-006, FR-001/002/003/012, Edge Case（模糊触发） |
| tests/test_memory.py | US3, SC-004, FR-006/007 |
| tests/test_clarification.py | US4, FR-008 |
| tests/test_reasoning.py | US5, FR-009 |
| tests/test_dialogue_rules.py | SC-002, SC-005, FR-004/005/013/014, 其余 Edge Cases |

## 退出标准

- 场景 1–7 的人工检查全部符合预期；
- `pytest -q` 全绿；
- `exam-chatbot script --json` 输出中 `questions` 字段全程 ≤1、
  危机场景 `crisis_mode` 为 true 且回应无技能内容。
