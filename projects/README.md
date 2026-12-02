# 学员提交区（projects/）

每组一个文件夹，四周的材料、作业和分享都提交到这里。

| 文件夹 | 课题 |
|---|---|
| `group-01` | AI 课程地图平台（Curriculum Mapping） |
| `group-02` | 技术转移 AI 智能体（Tech Transfer Agent） |
| `group-03` | AI 心理陪伴智能体 |
| `group-04` | 血管健康研究 AI 辅助科研 |

## 怎么提交
1. 认领自己组的文件夹（`group-01` … `group-04`，组号由教练分配）。
2. 每天把做好的东西、想分享的内容传进自己组文件夹；建议按日期或主题命名。
3. 结课交付（MVP＋交接说明）也提交到这里。

## 怎么传（新手照做，二选一）

> 前提：你有 GitHub 账号，且教练已给你开通本库写权限。还没开通？先把用户名发给教练。

### 方式 A：浏览器直接传（不用装任何软件）

1. 打开本库 <https://github.com/XJTLU-AOA-TECH/fde-training-learner>，登录你的 GitHub 账号。
2. 点进 `projects/` → 你组的文件夹（如 `group-01`）。
3. 点右上方 **Add file → Upload files**。
4. 把要传的文件拖进上传区（可多选；整个文件夹拖进去也可以，会保留文件夹结构）。
5. 在下方 **Commit changes** 处写一句说明（如「day1：老规矩 skill 第一版」），点绿色按钮提交。
6. 刷新页面能看到文件，就传好了。传错了没关系，再传一次覆盖或找教练。

### 方式 B：让你的 AI 帮你传（推荐，这就是本课的用法）

对你的 AI 工作台（Codex／Claude Code／DeepSeek Harness）说：

> 「把 https://github.com/XJTLU-AOA-TECH/fde-training-learner.git 克隆到本地，把我做的 skill 文件夹放进 projects/group-0X/（X 是我的组号），写一句 commit 说明，然后推送。」

AI 会替你完成克隆、放文件、提交、推送；第一次推送时按提示登录一次 GitHub 即可。

## 第 1 课传什么

- 你做的 **Skill 整个文件夹**（SKILL.md＋脚本＋已脱敏的材料）。
- 一份简短说明（可用 [项目章程模板](../templates/project-charter.zh-CN.md)）：解决什么问题、怎么触发、怎么做的、效果如何。
- 有截图、运行结果、想分享的心得，一并传。迭代过程记 [迭代记录](../templates/iteration-log.zh-CN.md)。

## 建议结构
- `project-charter.md` — 项目章程
- `iteration-log.md` — 迭代记录
- 每天的进展与分享
- 结课 MVP 与交接说明

模板见库内 [`templates/`](../templates/)。

> 提交需要 GitHub 账号＋本公开库写权限（建组时统一开通）。**本库所有人可见**：勿传他人隐私（真实姓名/联系方式/证件号）、密钥令牌、涉密审批或未脱敏的真实数据；练习用合成或脱敏材料。
