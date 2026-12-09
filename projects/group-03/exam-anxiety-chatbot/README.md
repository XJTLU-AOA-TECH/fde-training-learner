# exam-chatbot

**学业压力情绪支持 chatbot**——识别学业压力场景（考试、论文、汇报、面试前
焦虑），按 6 份技能规则给出非评判、有边界的情绪支持回应。

确定性规则引擎、纯 Python 标准库、离线运行；无 LLM API 依赖、无持久化存储。

> ⚠️ 本工具是课程项目原型，**不是心理治疗**。出现危机信号时，请优先联系专业
> 求助渠道（如心理援助热线 12356）。

## 安装与运行

```bash
uv venv .venv
uv pip install -e ".[dev]"

# 交互式对话
.venv/bin/exam-chatbot chat

# 单轮（测试/脚本）
.venv/bin/exam-chatbot respond "明天要做汇报，我觉得自己肯定会讲砸"

# 脚本会话（stdin 或文件；--json 输出内部状态投影）
printf '考试快到了，我好慌\n先这样吧\n' | .venv/bin/exam-chatbot script
.venv/bin/exam-chatbot script session.txt --json
```

三种模式的完整契约见
[specs/001-exam-anxiety-chatbot/contracts/cli.md](specs/001-exam-anxiety-chatbot/contracts/cli.md)。

## 运行行为测试

```bash
.venv/bin/pytest -q
```

端到端验证场景（7 个）见
[specs/001-exam-anxiety-chatbot/quickstart.md](specs/001-exam-anxiety-chatbot/quickstart.md)。

## 行为规则来源（skills/）

| 技能 | 文件 | 在 chatbot 中的实现 |
|------|------|--------------------|
| S01 场景识别与编排 | `skills/scenario-exam-anxiety/RULES.md` | `detector.py`（识别）+ `orchestrator.py`（编排：先接住→梳理→结束确认） |
| F01 连续上下文记忆 | `skills/function-context-memory/RULES.md` | `memory.py`（事实/归纳/未确认三分、纠正链、跨会话诚实回应） |
| F02 非评判安全表达 | `skills/function-safe-expression/RULES.md` | `templates.py` 反映类模板 + `orchestrator.py` 拒绝推进处理 |
| F03 情绪理解与理性思考并行 | `skills/function-emotion-reasoning/RULES.md` | `orchestrator.py` `_f03_*`（先情绪后区分、平衡总结、真实伤害保护） |
| F04 主动跟进 | `skills/function-active-followup/RULES.md` | `composer.py`（每轮 ≤1 主要追问）+ `templates.py` FOLLOWUP 变体 |
| F05 情绪梳理 | `skills/function-emotion-clarification/RULES.md` | `orchestrator.py` `_f05_turn`（先事件、区分框架、≤3 候选词、尊重用户措辞） |

## 已知边界（设计内，不是缺陷）

- **F06/F07/F08 未实现**（行动拆解/平衡看待/文字练习）：用户表达准备意愿时，
  系统降级为开放式追问并说明能力边界（FR-011），不伪造正式技能。
- **无跨会话记忆**：默认不落盘；被问到“上次”时系统会诚实说明只保留当前会话
  （FR-007）。
- **单人单会话**：无账户、无并发（课程项目范围，A2/A6）。
- **首轮问候**：首轮输入为问候语（你好/嗨/在吗）时返回固定开场白。属 chat
  基本 UX（与 contracts/cli.md 的启动提示同类意图），不是技能行为，spec 未点名。

## 项目工件

Spec-Driven Development 工件（spec / plan / research / data-model / contracts /
tasks / quickstart / constitution）位于 `specs/001-exam-anxiety-chatbot/` 与
`.specify/memory/constitution.md`。
