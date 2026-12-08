# 心理陪伴 Skill｜第 3 组第一课交付

## 解决什么问题

帮助学生在学业压力、人际委屈、反复反刍、任务拖延时表达感受，并在用户愿意时讨论一个可执行的小步骤。支持 4 个场景和 8 个按需调用的功能。

## 怎么触发

解压后，将完整的 `psychological-companion/` 文件夹放进 Codex 可读写的项目工作区。在工作台发送：

> 请按 psychological-companion/SKILL.md 的规则处理 psychological-companion/materials/material-A.md，并显示独立的课堂核查记录。

如果直接把工作区设置为该 Skill 文件夹，路径可简写成 `SKILL.md` 和 `materials/material-A.md`。

## 怎么运行

入口先读安全规则、调用协议和注册表，按情境读取对应的场景与功能规则。课堂样例会读取指定材料和背景规则卡。先发自然的用户回复，再单列课堂核查记录。真实用户对话中，安全规则优先，建议与练习遵循用户意愿。

## 效果与运行证据

| 位置 | 内容 |
|---|---|
| `outputs/首轮验收记录.md` | 安装版的三次运行、写回差异和补充复测 |
| `outputs/workspace-acceptance.md` | 交付用工作区副本的输入、首次输出、修订后复跑和新会话验证 |
| `outputs/workspace-correction.md` | 写回日期、发现的问题和规则原文 |
| `outputs/workspace-entry.diff` | 工作区入口文件的修改差异 |
| `archive/index.md` | 脚本生成的证据编号与 SHA256 |
| `materials/` | 可公开的背景摘要和合成案例 A、B |

从本文件所在目录运行 `python3 scripts/archive.py outputs/某次运行.md --note "用例说明"` 可追加存档。用 `sha256sum archive/EV-*.md` 或 `shasum -a 256 archive/EV-*.md` 独立复核。Windows PowerShell 可用 `Get-FileHash archive/EV-0004.md -Algorithm SHA256` 检查指定文件。

背景规模、可复用规则与有效性边界见 `docs/SOURCE_TRACEABILITY.md`。本组材料是心理陪伴原型，运行结果限课堂合成样例。ChatGPT 网页端自动调用和真实用户使用仍待验证。

## 课程提交

本文件夹对应课程仓库 `projects/group-03/psychological-companion/`。按老师指示通过 Git 提交课程目录。公开提交使用合成或脱敏材料，避开私人对话、真实身份信息和密钥。
