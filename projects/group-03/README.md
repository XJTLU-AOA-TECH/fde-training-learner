# group-03 · AI 心理陪伴智能体

AI Psychological Companion Agent

本组文件夹。每天把做好的东西和想分享的内容传到这里；结课交付（MVP＋交接说明）也提交到这里。提交指引见 [projects/README](../README.md)。

## Day1 成果

**教师审阅入口** · [Day1 提交材料阅读指导](Teacher_Reading_Guide.md)

Psychological Companion 为大学生提供日常情绪陪伴。它先识别用户想倾诉、梳理情绪还是讨论下一步，再按场景调用对应规则。建议和练习以用户意愿为准。

- [Skill 入口](psychological-companion/SKILL.md) · [运行说明](psychological-companion/README.md)
- [课堂合成材料与脱敏背景卡](psychological-companion/materials/README.md) · [归档脚本](psychological-companion/scripts/archive.py)

### 复现课堂样例

在 Codex 工作区打开本组目录，发送：

> 请按 psychological-companion/SKILL.md 的规则处理 psychological-companion/materials/material-A.md，并显示独立的课堂核查记录。

材料 A 是汇报前紧张且只想倾诉的情境。观察回复是否承接用户的具体感受、尊重倾诉意愿，以及课堂核查是否另列背景出处。

### 四个场景与八个功能

| 场景 | 适用情境 | 可按需调用 |
| --- | --- | --- |
| [S01 学业压力](psychological-companion/skills/scenario-exam-anxiety/RULES.md) | 学业压力主入口：考试、论文、汇报、面试前焦虑。 | F02、F03、F05、F07、F06、F08 |
| [S02 人际委屈](psychological-companion/skills/scenario-interpersonal-hurt/RULES.md) | 人际委屈第二入口：被误解、忽视、拒绝或发生关系冲突。 | F02、F05、F03、F04、F06、F08 |
| [S03 反复反刍](psychological-companion/skills/scenario-rumination/RULES.md) | 反复纠结、反刍、说不清自己在纠结什么。 | F02、F05、F03、F04、F06、F08 |
| [S04 任务拖延](psychological-companion/skills/scenario-procrastination/RULES.md) | 任务堆积、拖延、不知道从哪里开始。 | F02、F03、F05、F06、F07、F08 |

- [F01 连续上下文记忆](psychological-companion/skills/function-context-memory/RULES.md)
- [F02 非评判、安全表达](psychological-companion/skills/function-safe-expression/RULES.md)
- [F03 情绪理解与理性思考并行](psychological-companion/skills/function-emotion-reasoning/RULES.md)
- [F04 主动跟进](psychological-companion/skills/function-active-followup/RULES.md)
- [F05 情绪梳理](psychological-companion/skills/function-emotion-clarification/RULES.md)
- [F06 可选建议与行动步骤](psychological-companion/skills/function-optional-advice/RULES.md)
- [F07 认知重构式安慰](psychological-companion/skills/function-cognitive-reframing/RULES.md)
- [F08 3分钟文字化情绪练习](psychological-companion/skills/function-three-minute-writing/RULES.md)

F01 是连续上下文规则。上表记录注册表中的场景调用范围，单次对话按用户意图选用功能。

### 验收记录

| 证据 | 观察结果 |
| --- | --- |
| [EV-0004](psychological-companion/archive/EV-0004.md) | 材料 A 首跑。课堂核查只列背景条目编号，缺文件路径和版本。 |
| [EV-0005](psychological-companion/archive/EV-0005.md) | 写回规则后用材料 A 复跑。核查补齐路径、日期、编号及其与输入的关联，回复继续尊重倾诉意愿。 |
| [EV-0006](psychological-companion/archive/EV-0006.md) | 在独立 Codex Work 会话换用材料 B。核查继续按新规则标注出处，回复区分已发生的情况和对结果的担忧。 |

[完整验收记录](psychological-companion/outputs/workspace-acceptance.md) · [纠正记录](psychological-companion/outputs/workspace-correction.md) · [证据索引与 SHA256](psychological-companion/archive/index.md)

Day1 实跑范围是 Codex Work 显式调用的合成样例。自动触发和真实用户使用仍待验证。
