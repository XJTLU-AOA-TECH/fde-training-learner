# 第 1 课 · 做出你的第一个 Skill

> AI 时代的 Hello World。课前先读 [课前准备包](课前准备包.md)，把它交给你的 AI 工作台带你备课。

## 这一课里有什么
| 件 | 用途 |
|---|---|
| [课前准备包.md](课前准备包.md) | 课前上下文：交给 AI，让它按你的基础带你准备 |
| [deck/index.html](deck/index.html) | 17 页讲义，双击即开；N 键演讲备注、O 键总览 |
| [skill/old-rules/](skill/old-rules/SKILL.md) | 演示 Skill＋学员安装件（含存档脚本） |
| [stages/](stages/README.md) | 课堂三版快照 V1/V2，对照与自查 |
| [materials/](materials/00-主体说明.md) | 演示与练习材料（背景档案在 materials/records/） |
| [操作单.md](操作单.md) | 实操六步：产出→存档→纠正写回→新会话验证 |
| [讲课记录.md](讲课记录.md) | 上半场讲课的课堂记录：交给 AI 作复盘上下文 |
| [课堂原件/](课堂原件/逐字稿（腾讯会议识别）.md) | 腾讯会议识别整理的逐字稿与 AI 纪要（机器生成、未经逐字校对，两处删节已标记） |

## 这一课做什么
做出你的第一个 Skill：喂真实记录＋背景档案，得到带依据的判断和三条可执行建议，不知道标待确认；办完脚本存档；纠正写回 Skill，新会话不犯同一个错。第一小时看讲师当堂从几行字建到完整 Skill；第二小时从你的真实问题提炼场景，做成你自己的 Skill 装进 AI；最后 15 分钟现学现讲。

## 装进你的工作台
- DeepSeek Harness：`skill/old-rules/` 整个文件夹（含 scripts/）放进项目 `.agents/skills/`。
- Claude Code：放进 `.claude/skills/`。
- Codex：用工作区副本——`skill/old-rules/` 放工作区可见目录，对话里说「按 skill/old-rules/SKILL.md 的规矩，老规矩处理我喂的材料」。默认沙箱把 `.agents/` 设为只读，原生注册的写回会被拦。
- 存档脚本需要 python3（只用标准库）；不需要数据库、Docker、第三方库。

## 提交
做好的东西和分享传到 `projects/` 下自己组的文件夹（见库首页）。
