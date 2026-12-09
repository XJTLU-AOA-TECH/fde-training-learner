# Implementation Plan: 学业压力情绪支持 Chatbot

**Branch**: `001-exam-anxiety-chatbot` | **Date**: 2026-12-09 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-exam-anxiety-chatbot/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

构建一个确定性、离线可运行的命令行情绪支持 chatbot：识别学业压力场景
（考试/论文/汇报/面试前焦虑，S01），并按 5 个功能技能规则回应——非评判安全
表达（F02）、情绪理解与理性思考并行（F03）、主动跟进（F04）、情绪梳理
（F05）、会话内上下文记忆（F01）。技术路径：纯标准库 Python 规则引擎 +
模板化中文回应库 + 脚本化会话行为测试；危机信号检测作为管线第一级，优先级
高于一切技能（宪法 Principle I）。

## Technical Context

**Language/Version**: Python 3.11+（本机 3.15；目标兼容 3.11–3.13）

**Primary Dependencies**: 运行时零第三方依赖（Python 标准库）；开发/测试依赖 pytest（经 uv 安装到 venv）

**Storage**: 无持久化存储（FR-007/Principle IV：仅进程内会话状态，默认不落盘）

**Testing**: pytest + 脚本化会话 fixtures（tests/fixtures/sessions.py 维护基准表达集，A8）

**Target Platform**: macOS / Linux 本地 CLI（课程项目，单机运行）

**Project Type**: CLI 应用（交互式对话 + 单次输入 + 脚本会话三种模式）

**Performance Goals**: 单轮处理 < 100ms（规则匹配，量级上必然满足；无实际瓶颈）

**Constraints**: 离线运行、确定性输出（同输入同输出）、用户可见输出为简体中文、输出不得含内部 ID/流程标签（FR-005）、每轮主要追问 ≤1（FR-004）

**Scale/Scope**: 单用户、单会话；6 个技能行为规范（S01 + F01/F02/F03/F04/F05）；F06/F07/F08 不在范围（A4，降级处理）

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原则 | 门禁结论 | 设计如何满足 |
|------|----------|--------------|
| I. Safety First (NON-NEGOTIABLE) | PASS | 危机检测是管线第一级（`safety.py`），先于场景判定与全部技能执行；安全模式中止技能流程并持续至用户选择回到话题 |
| II. Empathy Before Advice | PASS | 场景首响路径固定为"反映情绪 → 至多一个追问"，模板库中不存在首响建议清单；`orchestrator` 对首响做结构约束 |
| III. Rule-Grounded, Non-Diagnostic | PASS | 每个行为模块对应一个 RULES.md 并在代码注释/测试中引用；模板措辞避免诊断、疗效、保密承诺；测试断言无内部 ID 泄漏 |
| IV. Minimal, Session-Bound Memory | PASS | `memory.py` 仅进程内；MemoryEntry 区分事实/归纳/未确认；无任何文件写入路径；跨会话询问有固定诚实回应 |
| V. Bounded, Natural Dialogue | PASS | 回应经 `composer` 统一出口：模板至多含一个问句槽位 + 输出期问句计数校验（超限即截断追加问句并告警） |
| Scope & Compliance | PASS | F06/F07/F08 降级路径实现在 `orchestrator`；运行时零网络依赖；输出简体中文；无疗效声称 |
| Workflow & Quality Gates | PASS | Spec Kit 工件齐备；每条规范性约束在 tests/ 有对应脚本化会话断言（见 tasks 映射） |

**Post-Phase-1 re-check（设计完成后复评）**: 数据模型与 CLI 契约不引入新依赖、
不新增持久化、不改变响应顺序约束 → 仍 PASS。无违例，Complexity Tracking 留空。

## Project Structure

### Documentation (this feature)

```text
specs/001-exam-anxiety-chatbot/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   └── cli.md
├── checklists/
│   └── requirements.md  # /speckit-specify 输出
└── tasks.md             # Phase 2 output (/speckit-tasks command)
```

### Source Code (repository root)

```text
exam-anxiety-chatbot/
├── skills/                          # 规范参考：6 份 RULES.md（行为契约来源，不随代码生成）
│   ├── scenario-exam-anxiety/RULES.md
│   ├── function-context-memory/RULES.md
│   ├── function-safe-expression/RULES.md
│   ├── function-emotion-reasoning/RULES.md
│   ├── function-emotion-clarification/RULES.md
│   └── function-active-followup/RULES.md
├── src/exam_chatbot/
│   ├── __init__.py                  # 包元信息（版本）
│   ├── __main__.py                  # python -m exam_chatbot 入口
│   ├── cli.py                       # 三种模式分发：chat / respond / script
│   ├── engine.py                    # ChatEngine：会话状态、管线顺序（safety→scenario→skills→composer）
│   ├── safety.py                    # 危机信号检测（F: FR-010）与安全回应（Principle I）
│   ├── detector.py                  # 学业压力场景识别 + 不确定时澄清（S01, FR-001/002）
│   ├── orchestrator.py              # S01 执行流程编排 + F06/07/08 降级（FR-011）
│   ├── memory.py                    # F01：MemoryEntry 管理、承接复述、纠正、跨会话诚实回应
│   ├── composer.py                  # 统一出口：模板选择、问句计数校验、内部标签防泄漏（FR-004/005）
│   ├── cues.py                      # 中文线索词表：场景词、情绪词、危机信号、澄清词（纯数据）
│   ├── language.py                  # 中文句子切分、问句识别、追问计数（A7 的判定实现）
│   └── templates.py                 # 简体中文回应模板库（反映/追问/梳理/安全/边界/承接）
└── tests/
    ├── conftest.py                  # 会话夹具、engine 工厂
    ├── fixtures/sessions.py         # 基准表达集 + 多轮脚本会话（A8，支撑 SC-001~006）
    ├── test_safety.py               # US2, SC-003, FR-010
    ├── test_scenario.py             # US1, SC-001, SC-006, FR-001/002/003/012
    ├── test_memory.py               # US3, SC-004, FR-006/007
    ├── test_clarification.py        # US4, FR-008
    ├── test_reasoning.py            # US5, FR-009
    └── test_dialogue_rules.py       # SC-002, SC-005, FR-004/005/013/014, Edge Cases
```

**Structure Decision**: 单一 CLI 项目（模板 Option 1 的精化）。按"管线阶段"而非
"分层架构"拆模块：safety/detector/orchestrator/memory/composer 对应宪法中
的优先级顺序，模块间只经 `engine.py` 传递会话状态。`skills/` 目录保留原始
RULES.md 作为规范参考（宪法 III：行为可追溯），运行时不解析、不依赖其格式。
不设 web/服务层（A2：v1 仅 CLI）。

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

（无违例，留空。）
