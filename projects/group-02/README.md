# group-02 · 技术转移 AI 智能体

Tech Transfer AI Agent

本组文件夹。每天把做好的东西和想分享的内容传到这里；结课交付（MVP＋交接说明）也提交到这里。提交指引见 [projects/README](../README.md)。

## 作品

### 1. 中译中 Skill（首版 12/8）

论文/技术报告/标准/白皮书的结构化中文解读。→ [zhong-yi-zhong/](zhong-yi-zhong/)

### 2. 科研画像 · 教师科研全景画像（12/9，Day 2 SDD 全流程交付）

按管委会决议**不评分、不评价、不排名**，只做真实、中立、完整的科研台账全景：事实概览＋类型/年度/级别计数分布＋全量成果明细＋中性摘要＋数据完整性提示。规格 v0.4（R1–R10），验收：正式用例 A–K 11/11、静态禁用词扫描 0 命中、独立审计 28/28、DOM 仿真 6/6、学员浏览器手动复核通过，六轮修正留痕。

→ [teacher-research-profile/](teacher-research-profile/)（入口：[交付与交接说明.md](teacher-research-profile/交付与交接说明.md)；原型双击 [index.html](teacher-research-profile/index.html)）

### 3. 科创画像 · 星图（12/16 第 3 课；12/22 教学简化版，12/23 手机版）

把本组科创画像项目正在开发的星图 UI 基线做成教学简化、脱敏、离线可开的演示版：保留「看领域 → 悬停/放大 → 点星团看画像 → 点实线看合作证据 → 返回/列表」主线；重点修掉放大 156% 后文字变糊/漂移、悬停跟手等真实可用性问题。20 位教师精简为 10 位示例教师（6 位有画像＋4 位预留位）、7 条关系；全部为虚构示例，已去掉内部编号、评审语汇与品牌标识。**12/23 增补手机版 UI/UX**：同一份 HTML ≤760px 自动启用「教师列表优先 + 教师列表/领域星图切换」，触控目标 ≥44px、地图标签放大、320–430px 无横向滚动。自动验证 **36/36** 通过（桌面 18＋手机 18；手机为 Chrome 移动仿真＋触摸＋微信 UA，非真机微信）；同伴已完成独立复试（2026-12-22，组内确认可提交；详细观察待补）。

→ [day3-starmap/](day3-starmap/)（入口：[README.md](day3-starmap/README.md)；单文件演示 [科创画像-星图-教学演示.html](day3-starmap/科创画像-星图-教学演示.html)；手机与改前改后截图见 [preview/](day3-starmap/preview/)；上一课：[teacher-research-profile/](teacher-research-profile/)）
