# Data Model: 学业压力情绪支持 Chatbot

**Feature**: 001-exam-anxiety-chatbot | **Date**: 2026-12-09

所有实体均为进程内对象（Principle IV / FR-007：无持久化、无序列化落盘）。
字段约束为规范性约束，实现与测试必须遵守。

## Entity: Message（消息）

| 字段 | 类型 | 约束 |
|------|------|------|
| role | enum | `user` \| `bot`，必填 |
| text | str | 1–2000 字符；空文本在 CLI 层被拒绝，不进入引擎 |
| seq | int | 会话内从 0 起的单调递增序号；bot 与 user 消息共用同一序列 |

关系：`Session.messages: list[Message]`（按 seq 排序，append-only，会话生命周期内不可删除或改写）。

## Entity: ScenarioDetection（场景判定）

| 字段 | 类型 | 约束 |
|------|------|------|
| status | enum | `not_scenario` \| `uncertain` \| `active` |
| cues | list[str] | 触发判定的线索词/模式标识（内部用，禁止出现在用户可见输出，FR-005） |
| via_clarification | bool | `active` 是否经澄清问题确认（对应 FR-002） |
| first_ack_seq | int \| None | 场景首响（empathy-before-advice，Principle II）的 bot 消息 seq；仅允许一次 |

状态迁移：
- `not_scenario → uncertain`：命中部分线索但组合不足（如仅情绪词、无场景词）。
- `uncertain → active`：用户澄清回答命中场景线索，置 `via_clarification=true`。
- `uncertain → not_scenario`：澄清回答明确指向非学业压力（接受纠正，FR-013）。
- `active` 一旦确立，会话内保持（记忆承接的依据）；用户否认场景 → 回退 `not_scenario` 并礼貌说明边界（Edge Case）。
- 任何状态 + 危机信号 → 会话进入 `crisis_mode`（见 Session）。

## Entity: MemoryEntry（记忆条目，F01）

| 字段 | 类型 | 约束 |
|------|------|------|
| kind | enum | `user_fact`（用户明说）\| `ai_inference`（AI 归纳）\| `unconfirmed`（提及未确认） |
| content | str | 1–300 字符；`ai_inference` 条目在被引用时 MUST 使用试探性措辞（FR-006） |
| topic_key | str | 归并键（如 `worried_about`、`event`、`deadline`），用于同一主题取最新有效条目 |
| source_seq | int | 来源消息 seq（`user_fact` 必为用户消息；`ai_inference` 可为 bot 消息） |
| superseded_by | int \| None | 被纠正时指向新条目 id；被 supersede 的条目不得再被承接引用 |
| id | int | 会话内唯一自增 |

规则：
- 纠正产生新条目（kind=`user_fact`）并置旧条目 `superseded_by`（FR-006，SC-004）。
- 承接复述优先级：有效 `user_fact` > 有效 `ai_inference`；同一主题只取最新有效条目。
- 会话内条目数无硬上限（内存约束，单会话量级可忽略）；但每条被引用前必须检查有效性。

## Entity: EmotionUnderstanding（情绪理解状态，F05/F03）

| 字段 | 类型 | 约束 |
|------|------|------|
| stated | list[str] | 用户自述情绪词（原词保留，≤5 个） |
| candidates | list[str] | 系统提供的候选情绪词；**≤3 个**（FR-008）；仅建议不作结论 |
| event | str \| None | 用户描述的具体事件（简短概括，≤100 字符）；梳理流程的入口（F05 执行流程 1） |
| interpretations | list[str] | 用户的个人解释/想法（F03 区分用，≤5 条） |
| endorsed | bool | 当前理解是否被用户认可/修正；未认可时总结 MUST 邀请修正 |

状态说明：本实体只作候选与过程记录（F05 适用边界："情绪标签只作候选，不替用户下结论"），任何字段都不得在输出中呈现为诊断结论。

## Entity: CrisisSignal（危机信号）

| 字段 | 类型 | 约束 |
|------|------|------|
| kind | enum | `self_harm` \| `suicidal` \| `hopelessness` |
| personhood | enum | `self`（第一人称/指向自己）\| `third_party`（转述他人）\| `ambiguous` |
| seq | int | 触发消息 seq |
| confirmed | bool | `third_party`/`ambiguous` 经澄清确认涉及本人后置 true |

规则：`personhood=self` 立即进入 `Session.crisis_mode`（FR-010）；`third_party` 先进入"关心+澄清"子状态，确认涉及本人后升级（Edge Case，R5）。

## Entity: Session（会话）

| 字段 | 类型 | 约束 |
|------|------|------|
| messages | list[Message] | append-only（见 Message） |
| scenario | ScenarioDetection \| None | 首次判定前为 None |
| memory | list[MemoryEntry] | 仅当前会话可见（Principle IV） |
| emotion | EmotionUnderstanding | 单例，随轮次更新 |
| stage | enum | `opening` \| `acknowledged` \| `exploring` \| `preparing` \| `closing`（S01 执行流程的阶段化） |
| crisis_mode | bool | true 时抑制全部技能输出，仅安全回应与回到话题的选择（FR-010） |
| crisis_clarifying | bool | third_party/ambiguous 关心+澄清子状态（research.md R5）；true 期间常规技能流程挂起，仅处理“确认涉及本人→升级 crisis_mode”与“确认涉及他人→恢复常规流程” |
| declined_advance | bool | 用户表达"不想继续/只倾诉"后置 true；后续轮次不再推进性提问（FR-013） |
| turn | int | 已完成的 user→bot 轮次计数（模板轮换用，R4） |

不变量（测试断言）：
1. `crisis_mode=true` 时，bot 消息不得包含任何技能推进内容（SC-003）。
2. `stage=opening`（场景首响）时，bot 消息不得以建议/清单开头（Principle II，SC-001）。
3. 任一 bot 消息问句计数 ≤1（SC-002，A7 判定）。
4. 任一 bot 消息不含内部标识（`S0`/`F0` 模式、"skill"、"阶段"、"模板"等内部词）（SC-005）。
5. 会话对象不得被序列化到文件系统（Principle IV）。
