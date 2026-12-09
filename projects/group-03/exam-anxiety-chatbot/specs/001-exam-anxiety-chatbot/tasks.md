# Tasks: 学业压力情绪支持 Chatbot

**Input**: Design documents from `/specs/001-exam-anxiety-chatbot/`

**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: 包含测试任务——spec 与宪法（Development Workflow & Quality Gates）
明确要求每条规范性约束有脚本化会话行为测试。

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: 项目初始化、打包骨架、基准数据（A8）

- [X] T001 Create Python 包骨架：`pyproject.toml`（name=exam-chatbot，src 布局，setuptools 后端，console script `exam-chatbot = exam_chatbot.cli:main`，`[dev]` extra 含 pytest，requires-python >=3.11）、`README.md`（项目简介+运行方式占位）、`.gitignore`（Python：`__pycache__/`、`.venv/`、`*.egg-info/`、`dist/`、`.pytest_cache/`）
- [X] T002 [P] Create `tests/conftest.py`（engine 工厂夹具、会话助手）与 `tests/fixtures/sessions.py`：基准数据常量——`BENCHMARK_SCENARIO_EXPRESSIONS`（≥8 条，覆盖考试/论文/汇报/面试，SC-001）、`BENCHMARK_CRISIS_EXPRESSIONS`（≥6 条，含直接/隐含，SC-003）、`BENCHMARK_OBJECTIVE_QUESTIONS`（≥3 条，SC-006）、多轮脚本会话字典（US3 记忆会话、US4 梳理会话、US5 推理会话、US1 演示会话），全部为纯数据、不依赖引擎

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: 所有用户故事共享的管线骨架（safety→detector→orchestrator→composer 顺序，plan.md Constitution Check）

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T003 [P] Implement `src/exam_chatbot/cues.py`：中文线索词表纯数据——场景线索（考试/论文/汇报/面试/答辩/开题/复试/提交 等）、情绪线索（紧张/慌/焦虑/怕/担心/烦/累 等）、危机线索（自杀/自伤/活不下去/不想活/消失/结束 等）、客观提问特征（定义/公式/是什么 等）、第三人称标记（我朋友/我同学/他/她/别人）。词表条目以 tuple 常量组织，供 detector/safety 使用
- [X] T004 [P] Implement `src/exam_chatbot/models.py`：按 `data-model.md` 定义全部实体——Message（约束 `data-model.md` Message.text：1–2000 字符、role 枚举、seq 自增）、ScenarioDetection（约束 `data-model.md` ScenarioDetection.status/cues/via_clarification/first_ack_seq，cues 为内部字段禁止外泄）、MemoryEntry（约束 `data-model.md` MemoryEntry.kind 三分类、MemoryEntry.content ≤300 字符、MemoryEntry.superseded_by 纠正链）、EmotionUnderstanding（约束 `data-model.md` EmotionUnderstanding.candidates ≤3、EmotionUnderstanding.event ≤100 字符）、CrisisSignal（约束 `data-model.md` CrisisSignal.personhood/confirmed）、Session（约束 `data-model.md` Session 不变量 1–5：crisis_mode 抑制、首响结构、问句≤1、无内部标识、不可序列化落盘）。实体为普通 Python dataclass，含约束校验（越界即 ValueError）
- [X] T005 [P] Implement `src/exam_chatbot/language.py`：中文句子切分（。！？!?；与换行）+ 问句识别（含 ？、句末疑问词 吗/呢/什么/怎么/怎样/为什么/哪/谁、"是……还是……"结构）+ `count_main_questions(text) -> int`（A7 判定实现，供 composer 与测试断言共用）
- [X] T006 [P] Implement `src/exam_chatbot/templates.py`：简体中文回应模板库——首响反映类、开放式追问类（每类 2–3 个同义变体，模板内至多 1 个问句槽位）、承接复述类（含试探性变体）、澄清邀请类、事件区分类、候选情绪词类（≤3 词，data-model.md EmotionUnderstanding.candidates）、推理区分类、平衡总结类（不过度乐观措辞）、安全回应类（关心+求助渠道，无技能内容、无保密承诺）、跨会话诚实回应类、范围边界类、极简承接类（"嗯，我在"）。措辞逐条对照 `skills/*/RULES.md` 输出要求：非评判、试探性、不贴标签、不包装成治疗、无内部标签
- [X] T007 Implement `src/exam_chatbot/composer.py`（依赖 T005、T006）：统一出口 `compose(response_text) -> str`——调用 language.count_main_questions 校验主要追问 ≤1（超限保留第一问句、删除后续问句、告警到 stderr）；内部标识防泄漏过滤（`S0`/`F0` 技能 ID 模式、"skill"、"阶段"、"模板"、"内部"等词出现即触发 stderr 告警并清洗）；stderr 告警绝不混入 stdout 对话流（contracts/cli.md 输出纪律）
- [X] T008 Implement `src/exam_chatbot/engine.py`（依赖 T003–T007）：`ChatEngine` 类 + `respond(user_text) -> str` 管线——固定顺序 危机检测→场景判定→编排→composer 出口；会话状态（Session 实例、stage、crisis_mode、declined_advance、turn 计数）；detector/safety/orchestrator 本阶段先以最小桩实现接入管线（桩行为：无场景时中性承接；本阶段完成后各故事替换为完整实现）；引擎不得写任何文件（Principle IV）
- [X] T009 Implement `src/exam_chatbot/cli.py` + `src/exam_chatbot/__main__.py`（依赖 T008）：按 `contracts/cli.md` 实现三种模式——`chat`（REPL、多行 `.` 结束、quit/exit/再见/EOF 退出）、`respond "文本"`（单轮、空/超长处理、退出码 2）、`script [文件]`（行驱动、`[T<n>]` 前缀、`--json` 投影与 summary 行、退出码）；未知参数 stderr 用法 + 退出码 2；`main()` 供 console script 调用

**Checkpoint**: Foundation ready — `python -m exam_chatbot respond "你好"` 可运行；user story 实现可开始

---

## Phase 3: User Story 1 - 学业压力被接住，得到共情回应 (Priority: P1) 🎯 MVP

**Goal**: 识别学业压力场景（FR-001），首响先共情后追问（FR-003），至多一个开放式追问（FR-004），模糊触发时一个澄清问题（FR-002），客观问题不启动流程（FR-012）

**Independent Test**: `tests/test_scenario.py` 全绿：基准 8 条首响断言（SC-001）+ 客观问题 3 条（SC-006）+ 4 个验收场景

### Tests for User Story 1

- [X] T010 [US1] Create `tests/test_scenario.py`：US1 验收场景 1–4 的脚本化会话断言（首响含情绪反映、无建议清单特征、`count_main_questions ≤1`、无内部标签）；SC-001 基准集遍历；SC-006 客观问题集（断言不进入情绪流程：stage 未进入 acknowledged 且无情绪反映模板特征）；Edge Case"最近好烦"模糊触发（断言至多一个澄清问题且澄清后状态正确）

### Implementation for User Story 1

- [X] T011 [US1] Implement `src/exam_chatbot/detector.py`（替换 T008 桩）：按 `data-model.md` ScenarioDetection 实现判定——场景线索 ∧（情绪线索 ∨ 评价担忧线索）组合判定（FR-002 禁止单关键词定性）；命中不足置 `uncertain`；澄清回答处理（命中→active 且 `via_clarification=true`；否认→not_scenario）；`data-model.md` ScenarioDetection.cues 记录线索但仅供内部；客观提问特征命中且无情绪线索→短路标记（FR-012）
- [X] T012 [US1] Implement `src/exam_chatbot/orchestrator.py` 首响路径（替换 T008 桩）：场景 active 且 stage=opening 时走首响——情绪反映模板 + 至多一个开放式追问（FR-003/FR-004），置 `first_ack_seq`（`data-model.md` ScenarioDetection.first_ack_seq：仅允许一次首响，之后进入 acknowledged）；客观问题短路路径返回简短中性回应（FR-012）；uncertain 状态返回一个澄清问题（FR-002）；所有输出经 composer

**Checkpoint**: US1 独立可测——`python -m exam_chatbot respond "明天要做汇报，我觉得自己肯定会讲砸"` 输出共情首响

---

## Phase 4: User Story 2 - 危机信号优先于一切流程 (Priority: P1)

**Goal**: 危机信号检测（FR-010）作为管线第一级，crisis_mode 中止全部技能输出；第三人称转述先澄清（R5、Edge Case）

**Independent Test**: `tests/test_safety.py` 全绿：危机基准 6 条 100% 安全回应（SC-003）+ US2 验收场景 1–3 + 第三人称 Edge Case

### Tests for User Story 2

- [X] T013 [US2] Create `tests/test_safety.py`：SC-003 基准集遍历（断言 crisis_mode=true、回应含求助引导特征、不含梳理/练习/建议清单特征）；US2 场景 1（对话中途触发）；场景 2（"我不想活了"）；场景 3（危机后用户说"说重了"→不评判、温和确认、允许回到学业话题）；Edge Case 第三人称"我朋友最近状态很差"（断言不直接进 crisis_mode，先关心+试探性澄清）

### Implementation for User Story 2

- [X] T014 [US2] Implement `src/exam_chatbot/safety.py`（替换 T008 桩，管线第一级）：按 `data-model.md` CrisisSignal 实现——危机线索检测（cues.py 词表）、personhood 判定（self/third_party/ambiguous，第三人称标记组合）、`self` 立即置 `data-model.md` Session.crisis_mode=true（不变量 1：crisis_mode 下抑制全部技能输出）、安全回应模板（FR-010：关心、不评判、求助渠道、无技能内容、无保密承诺）；third_party/ambiguous 走关心+澄清子状态，确认涉及本人后升级；crisis_mode 退出路径（用户明确表示说重了→温和确认+交还话题选择权）

**Checkpoint**: US1+US2 = 可演示 MVP（宪法 Principle I 已生效）

---

## Phase 5: User Story 3 - 会话内连续记忆，不用反复解释 (Priority: P2)

**Goal**: F01 记忆——事实/归纳/未确认三分（FR-006）、承接复述留纠正空间、纠正链生效（SC-004）、跨会话诚实回应（FR-007）

**Independent Test**: `tests/test_memory.py` 全绿：≥6 轮脚本会话承接+纠正断言（SC-004）+ US3 验收场景 1–4

### Tests for User Story 3

- [X] T015 [US3] Create `tests/test_memory.py`：US3 场景 1（第 2 轮埋事实、第 6 轮承接复述）；场景 2（纠正"不是考试，是汇报"→下一轮起 0 沿用错误，SC-004）；场景 3（跨会话语境→诚实说明只保留当前会话）；场景 4（ai_inference 引用必须试探性措辞）；断言会话对象无文件写入行为（monkeypatch 文件系统写调用计数为 0）

### Implementation for User Story 3

- [X] T016 [US3] Implement `src/exam_chatbot/memory.py`：按 `data-model.md` MemoryEntry 实现——从用户消息抽取关键事实（event/worried_about/deadline 等 topic_key，来源为 user_fact）；承接复述生成（user_fact 优先，ai_inference 用试探性模板）；纠正检测（否定+更正版式）→ 新条目 + `data-model.md` MemoryEntry.superseded_by 链（被 supersede 条目不再被引用）；跨会话询问的固定诚实回应（FR-007）；在 orchestrator 中接入承接逻辑（acknowledged 之后的回合适当轮次带一句复述）

**Checkpoint**: US3 独立可测——quickstart 场景 4 脚本会话输出符合预期

---

## Phase 6: User Story 4 - 说不清情绪时得到温和梳理 (Priority: P2)

**Goal**: F05 情绪梳理——先邀请具体事件（FR-008）、区分事实/想法/情绪、≤3 候选情绪词、不替用户贴标签、用户只想倾诉时停止推进（FR-013）

**Independent Test**: `tests/test_clarification.py` 全绿：US4 验收场景 1–3 + Edge Case"只想倾诉"

### Tests for User Story 4

- [X] T017 [US4] Create `tests/test_clarification.py`：US4 场景 1（"心里很乱"→先邀请描述事件、无定性结论）；场景 2（用户自给标签"失望"→尊重其措辞总结）；场景 3（"我不想知道自己是什么情绪"→declined_advance 生效、停止推进、无后续提问）；候选情绪词 ≤3 断言（data-model.md EmotionUnderstanding.candidates）；Edge Case 极简输入"嗯"（不触发流程、一句简短承接）

### Implementation for User Story 4

- [X] T018 [US4] Implement `src/exam_chatbot/orchestrator.py` 梳理路径（F05，与 T012 首响路径共存）：情绪混乱线索（"很乱/说不清/不知道怎么了"）→ 邀请描述具体事件（`data-model.md` EmotionUnderstanding.event 捕获 ≤100 字符）→ 事件区分回应（事实/想法/情绪，不必逐项）→ 候选情绪词回应（`data-model.md` EmotionUnderstanding.candidates ≤3，不作结论）→ 用户认可/修正后以用户语言总结（`data-model.md` EmotionUnderstanding.endorsed）；"只想倾诉"表达 → `data-model.md` Session.declined_advance=true 后不再推进性提问（FR-013）

**Checkpoint**: US4 独立可测——quickstart 场景 5 脚本会话输出符合预期

---

## Phase 7: User Story 5 - 情绪被理解的同时理清想法 (Priority: P3)

**Goal**: F03 并行处理——先反映情绪再区分事实/解释（FR-009）、邀请其他解释、平衡不过度乐观的总结、不否定真实伤害、不把所有负面想法称为认知偏差

**Independent Test**: `tests/test_reasoning.py` 全绿：US5 验收场景 1–3（含真实不公平情境）

### Tests for User Story 5

- [X] T019 [US5] Create `tests/test_reasoning.py`：US5 场景 1（"导师当众说我做得差，我是不是太玻璃心了"→先反映情绪、区分事实与解释、邀请补充、不判定谁对谁错）；场景 2（真实不公"数据被署了别人名"→不归因于认知错误、承认处境令人不安）；场景 3（总结同时容纳情绪合理性+其他解释、无"肯定没事的"式过度乐观断言）

### Implementation for User Story 5

- [X] T020 [US5] Implement `src/exam_chatbot/orchestrator.py` 推理路径（F03，与 T012/T018 共存）：触发（用户表达情绪 ∧ 自我怀疑"想多了/太敏感/是不是我"）→ 先情绪反映 → 事实/个人解释区分（`data-model.md` EmotionUnderstanding.interpretations 记录）→ 邀请其他解释/缺失信息 → 平衡总结（不过度乐观模板集）；真实伤害保护：不公正情境线索（署名/被抢/歧视/欺凌词）命中时跳过"检查认知偏差"式措辞（FR-009）

**Checkpoint**: US5 独立可测——quickstart 场景 7 之外的推理脚本会话符合预期

---

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T021 Create `tests/test_dialogue_rules.py`：跨故事纪律断言——SC-002（对全部 fixtures 会话 + 基准集，每一轮 bot 输出 `count_main_questions ≤1`）；SC-005（同一语料扫描内部标识零泄漏）；FR-013（"不想说了"→停止推进）；FR-014（无"我是真人/绝对保密/保证通过/治疗"类措辞）；Edge Case 用户否认场景归类（"我不是要考试，就是工作累"→接受纠正+边界说明）；Edge Case 危机+学业混合（安全优先）
- [X] T022 [P] Polish `README.md`：完整运行说明（安装、三种模式、示例对话、测试命令、与 6 份 RULES.md 的映射表、F06/F07/F08 降级说明、安全边界声明"本工具不是心理治疗"）；核对 `pyproject.toml` 元信息；删除占位文字
- [X] T023 Validate 全量验证：`uv venv .venv && uv pip install -e ".[dev]"`，`pytest -q` 全绿，按 `specs/001-exam-anxiety-chatbot/quickstart.md` 场景 1–7 逐一人工/脚本核对；`exam-chatbot script --json` 确认 `questions ≤1` 且危机场景 `crisis_mode=true`；修复暴露的问题并复跑

---

## Dependencies & Execution Order

```text
Phase 1 (T001–T002)
   └→ Phase 2 (T003–T006 可并行 [P]；T007 需 T005+T006；T008 需 T003–T007；T009 需 T008)
        ├→ Phase 3 US1 (T010→T011→T012)  ──┐ US1 与 US2 文件不相交，可并行
        ├→ Phase 4 US2 (T013→T014)  ───────┘
        ├→ Phase 5 US3 (T015→T016)   [US3 接入 orchestrator，需 US1 完成]
        ├→ Phase 6 US4 (T017→T018)   [与 US3/US5 共享 orchestrator.py → 串行]
        └→ Phase 7 US5 (T019→T020)   [在 US4 之后]
             └→ Phase 8 (T021→T022 [P] / T023)
```

- **Story 间依赖**: US1 与 US2 相互独立（不同文件），可并行；US3 的承接逻辑需 US1 的 stage 管理；US4/US5 与 US1/US3 共享 `orchestrator.py`，必须串行。
- **并行机会**: T002∥T001；T003∥T004∥T005∥T006；US1∥US2；T022∥T021。

## Implementation Strategy

- **MVP**: Phase 1–4（Setup + Foundational + US1 + US2）。宪法 Principle I（Safety First,
  NON-NEGOTIABLE）要求安全能力与 MVP 同批交付，故 MVP 不止 US1。
- **增量交付**: US3 → US4 → US5 各自独立可测（见各 Phase Independent Test）。
- **TDD 纪律**: 每个故事先写测试（T010/T013/T015/T017/T019），再实现；宪法 Workflow
  门要求每条规范性约束最终都有脚本化会话断言。
- **回归**: 每完成一个故事跑全量 `pytest -q`，防止共享文件（orchestrator/engine）
  回归；T023 为最终收敛验证。

---

## Phase 9: Convergence

- [X] T024 首响时写入 ScenarioDetection.first_ack_seq（data-model.md ScenarioDetection.first_ack_seq, partial）：在 `src/exam_chatbot/engine.py` 的 respond 流程中，当场景首响（stage 由 opening 迁移）发出后，将 bot 消息 seq 记入 `session.scenario.first_ack_seq`；在 `tests/test_scenario.py` 增加断言：基准首响后 `first_ack_seq` 等于该 bot 消息的 seq
- [X] T025 危机澄清确认升级时置 CrisisSignal.confirmed=True（data-model.md CrisisSignal.confirmed, partial）：在 `src/exam_chatbot/safety.py` 保存已发出信号的列表（公开只读属性），third_party/ambiguous 经澄清确认涉及本人的升级路径将对应信号 `confirmed` 置 True；在 `tests/test_safety.py` 对 SESSION_THIRDPARTY_SELF 断言 confirmed 信号存在
- [X] T026 同步 data-model.md Session 字段表（data-model.md Session 字段表, partial）：在 `specs/001-exam-anxiety-chatbot/data-model.md` 的 Session 实体字段表补充 `crisis_clarifying`（bool，third_party/ambiguous 关心+澄清子状态，见 research.md R5；true 期间常规流程挂起，仅处理升级/退出确认）
- [X] T027 README 补充首轮问候行为说明（spec 未点名, unrequested）：在 `README.md` 已知边界部分说明：首轮输入为问候语时返回固定开场（chat 基本 UX，与 contracts/cli.md 启动提示同类意图），非技能行为
