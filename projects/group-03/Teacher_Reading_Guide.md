# Day1 提交材料阅读指导

第 3 组 · Psychological Companion（心理陪伴 Skill）

## 建议阅读顺序

| 顺序 | 打开文件 | 看什么 |
| --- | --- | --- |
| 1 | [组首页 README](README.md) | 了解 Skill 解决的问题、使用方式以及 4 个场景与 8 个功能的对应关系。 |
| 2 | [Skill 入口](psychological-companion/SKILL.md) | 看 AI 如何识别场景、按需读取功能规则，并根据用户意愿给出回应。 |
| 3 | [课堂验收记录](psychological-companion/outputs/workspace-acceptance.md) | 看首次运行、纠正写回、同题复跑和新会话验证的完整过程。 |

## 重点核对三份证据

| 文件 | 阅读时关注 |
| --- | --- |
| [EV-0004 · 材料 A 首跑](psychological-companion/archive/EV-0004.md) | 用户汇报前紧张，只想倾诉。回复尊重了这一意愿，课堂核查只列出背景条目编号，缺少路径和版本。 |
| [EV-0005 · 同题复跑](psychological-companion/archive/EV-0005.md) | 对照首跑。写回规则后，核查记录补齐文件路径、日期、条目编号及其与输入的关联。 |
| [EV-0006 · 新会话验证](psychological-companion/archive/EV-0006.md) | 换到独立会话和考试案例，检查 AI 是否仍会标明出处，并区分已发生的情况和对考试结果的担忧。 |

想看具体改了哪条规则，可对照[纠正记录](psychological-companion/outputs/workspace-correction.md)和[修改差异](psychological-companion/outputs/workspace-entry.diff)。

## 如需现场试跑

在 Codex 工作区打开本组目录，复制下面这段话：

> 请按 psychological-companion/SKILL.md 的规则处理 psychological-companion/materials/material-A.md，并显示独立的课堂核查记录。

观察面向用户的回复是否承接了打开讲稿时的紧张、是否尊重只想倾诉的要求。再检查独立核查记录能否定位到背景卡的路径、日期和具体条目。

[课堂合成样例与脱敏背景卡](psychological-companion/materials/README.md) · [归档脚本](psychological-companion/scripts/archive.py) · [证据索引与 SHA256](psychological-companion/archive/index.md)

Day1 实跑使用 Codex Work 显式调用和合成样例。自动触发与真实用户使用仍待验证。
