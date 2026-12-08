# FDE Training · 学员公开库

> 「人人都是 FDE」四周实践课 · FDE Lab
> **仓库地址：<https://github.com/XJTLU-AOA-TECH/fde-training-learner>**

本库公开、面向学员，是课程材料的**唯一发布处**——不用在群里单独收 markdown，clone 本库即可。材料随课程进度放入：每课课前准备包课前发布，讲过的内容课后归档。讲师内部件（讲稿、规划、服务器配置）不在本库。

## 快速开始

```bash
git clone https://github.com/XJTLU-AOA-TECH/fde-training-learner.git
cd fde-training-learner
```

每课课前：打开对应课次文件夹的「课前准备包.md」，把它交给你的 AI 工作台（Codex／Claude Code／DeepSeek Harness），让 AI 帮你安排课前学习。

## 当前课次

| 课次 | 日期 | 主题 | 文件夹 |
|---|---|---|---|
| 第 1 课 | 2026-12-2 | 做出你的第一个 Skill | `day1/` |
| 第 2 课 | 2026-12-9 | 用规格做出一个能验收的原型 | [day2/](day2/README.md) |

后续课次材料在每次开课前发布。`day1/` 含：课前准备包（课前上下文）、讲义 deck、Skill、操作单、`materials/`、`class-record/`（讲课部分课堂记录：整理版＋腾讯会议识别原件）。

Day 2 学员材料已于课前发布，包含准备包、中英双语课件、专注伙伴原型、操作单、规格模板和用例。先打开 [Day 2 课前准备包](day2/课前准备包.md)。

## 怎么用课前准备包

它是发给你的 AI 的**课前上下文**，不是讲义。交给 AI，对它说：

> 「这是第 N 课的课前上下文。先问我几个问题判断我的基础，再据此安排：哪些概念我要先了解、按什么顺序、对应看哪些视频；最后检查我的环境是否就绪。」

按 AI 的安排走，照准备清单装好环境。

## 提交与分享（projects/）

每组一个文件夹（`projects/group-01` … `group-04`，组号由教练分配）。每天把做好的东西、想分享的内容传到自己组文件夹；结课交付（MVP＋交接说明）也提交到这里。提交需要 GitHub 账号＋本库写权限（建组时统一开通）。

项目章程、迭代记录的模板见 [`templates/`](templates/)。

## 各组进展（projects/）

四个组的作品实时展示在这里：已提交的写明简介与具体工作内容，尚未提交的如实留空，随提交更新。

### 第 1 组 · AI 课程地图平台 — 尚未提交

文件夹已建（[`projects/group-01/`](projects/group-01/)），等待第一次提交。

### 第 2 组 · 技术转移 AI 智能体 — 已提交（首版 12/8）

**简介：**「中译中」Skill——把一篇论文、技术报告、标准或白皮书读完全文，用业界能看懂的中文做一份结构化解读，帮「不在该细分方向、但需要判断其价值」的人快速看懂。不是逐段翻译，是一份可独立阅读的中文报告。

**具体工作内容：**
- 触发词「中译中」（兼容语音变体），给出或指向文件即启动；目标文件不明确时先确认、不猜。
- 固定五主题输出：**文件内容 / 技术主题 / 研究领域 / 业界新鲜度 / 适用产品与产业范围**，外加报告头（实际标题、出处、DOI、发表与接收时间、作者单位）。
- 自带纯标准库 PDF 全文提取脚本 [`scripts/extract_pdf.py`](projects/group-02/zhong-yi-zhong/scripts/extract_pdf.py)（无第三方依赖，自行解压 FlateDecode、还原文本）；中文或扫描件提取差时回退逐页渲染读图。
- 写作纪律：严格区分「原文所述」与「推断」、关键数字在摘要/结果/结论间交叉核对、输出前过一遍质量自检。

→ [`projects/group-02/zhong-yi-zhong/`](projects/group-02/zhong-yi-zhong/)（SKILL.md＋提取脚本）

### 第 3 组 · AI 心理陪伴智能体 — 已提交（首版 12/8）

**简介：** 面向大学生的情绪陪伴 Agent，覆盖学业压力、人际受伤、反刍、拖延四类场景。安全优先、按用户同意回应——用户没开口就不主动塞建议、重构或练习，只想倾诉就留空间。

**具体工作内容：**
- **4 场景 × 8 功能**的模块化结构：场景＝考试焦虑 / 人际受伤 / 拖延 / 反刍；功能＝主动跟进、认知重构、上下文记忆、情绪澄清、情绪推理、可选建议、安全表达、三分钟书写。
- 安全策略（[`SAFETY_POLICY.md`](projects/group-03/psychological-companion/docs/SAFETY_POLICY.md)）＋调用协议前置；用 [`skill_registry.json`](projects/group-03/psychological-companion/config/skill_registry.json) 解析主场景，输入含糊只问一个澄清问题。
- 同意边界写进主流程：首次回应学业压力先反映一个具体细节，至多一个开放问题，不预设对话路径。
- 配套文档齐全：架构、调用协议、安全策略、理论映射、来源可追溯、Agent 配置（`agents/openai.yaml`）。

→ [`projects/group-03/psychological-companion/`](projects/group-03/psychological-companion/)（SKILL.md＋docs／skills／config／agents）

### 第 4 组 · 血管健康研究 AI 辅助科研 — 尚未提交

文件夹已建（[`projects/group-04/`](projects/group-04/)），等待第一次提交。

## 公开口径

- 进本库的材料均经讲师脱敏放行：不含内网地址、密钥、第三方隐私。
- 不承诺证书、学分、生产上线、商业成功。

## 许可

MIT © 2026 FDE Lab · XJTLU-AOA-TECH，见 [LICENSE](LICENSE)。
