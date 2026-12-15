# FDE Training · 学员公开库

> 「人人都是 FDE」四周实践课 · FDE Lab
> **仓库地址：<https://github.com/XJTLU-AOA-TECH/fde-training-learner>**

本库公开、面向学员，是课程材料的**唯一发布处**——不用在群里单独收 markdown，clone 本库即可。材料随课程进度放入：每课课前准备包课前发布，讲过的内容课后归档。讲师内部件（讲稿、规划、服务器配置）不在本库。

## 这门课在做什么

FDE Training 是 FDE Lab 的四周实践课，信一句话：**人人都是 FDE**——不必先成为工程师，也能用 AI 把真实问题做成能运行、能验收的东西。

我们**用 FDE 的方法教 FDE**：每次课第一小时，讲师带着把一个真实小问题从头走一遍；第二小时，你做自己的。课后把成果部署到 GitHub 自己组的文件夹，留下可核查的作品和迭代记录。四周四个 Day，从做出你的第一个 Skill 开始，一步步把它长成一个能运行、能交付的小系统。

四个组各带一个真实问题来：AI 课程地图、科技成果转化、心理陪伴、血管健康科研。结课时每组留下一个能跑的 MVP 和一份交接说明——不是作业，是作品。

## 快速开始

```bash
git clone https://github.com/XJTLU-AOA-TECH/fde-training-learner.git
cd fde-training-learner
```

每课课前：打开对应课次文件夹的「课前准备包.md」，把它交给你的 AI 工作台（Codex／Claude Code／DeepSeek Harness），让 AI 帮你安排课前学习。

## 当前课次

| 课次 | 日期 | 主题 | 文件夹 |
|---|---|---|---|
| 第 1 课 | 2026-12-2 | 做出你的第一个 Skill | [day1/](day1/README.md) |
| 第 2 课 | 2026-12-9 | 用规格做出一个能验收的原型 | [day2/](day2/README.md) |
| 第 3 课 | 2026-12-16 | 产品设计：从能运行到他人能用 | [day3/](day3/README.md) |
| 第 4 课 | 2026-12-23 | 部署自己的作品，做一张能扫码的海报 | [day4/](day4/README.md) |

后续课次材料在每次开课前发布。`day1/` 含：课前准备包（课前上下文）、讲义 deck、Skill、操作单、`materials/`、`class-record/`（讲课部分课堂记录：整理版＋腾讯会议识别原件）。

第 2 课从[课前准备包](day2/课前准备包.md)开始，课后可用[课堂记录](day2/class-record/README.md)复盘，按[操作单](day2/操作单.md)重跑[专注伙伴原型](day2/prototype/index.html)的验收用例。写自己的规格时，可以用[一页规格模板](day2/规格模板.md)或 [GitHub Spec Kit 规格模板](day2/spec-template.md)。

第 3 课请先读[课前准备包](day3/课前准备包.md)，带上本组原型和一条真实任务。原型还没跑通的组，可以带现有页面、流程或报错来。课件、操作单和可选任务卡留到课堂使用；课后可用[课堂记录](day3/class-record/README.md)复盘，没有现成原型时可跟练[数字分身 UI 练习](day3/example/README.md)。

Day4 的课前准备从 [准备包](day4/课前准备包.md) 开始：周一检查环境与demo构建，周二报实际卡点，周三带原项目来发布和做海报。真实连接值及组令牌由教练通过课程渠道提供，不在公开库提交。

## 怎么用课前准备包

它是发给你的 AI 的**课前上下文**，不是讲义。交给 AI，对它说：

> 「这是第 N 课的课前上下文。先问我几个问题判断我的基础，再据此安排：哪些概念我要先了解、按什么顺序、对应看哪些视频；最后检查我的环境是否就绪。」

按 AI 的安排走，照准备清单装好环境。

## 提交与分享（projects/）

每组一个文件夹（`projects/group-01` … `group-04`，组号由教练分配）。每天把做好的东西、想分享的内容传到自己组文件夹；结课交付（MVP＋交接说明）也提交到这里。提交需要 GitHub 账号＋本库写权限（建组时统一开通）。

项目章程、迭代记录的模板见 [`templates/`](templates/)。

## 学员作品 · 四周进展（projects/）

四周四个 Day，每个 Day 各组都往自己文件夹部署当天的东西。下面按 Day 展示：已交的写明做了什么，没交的如实留空，随提交更新。

### Day 1 · 做出你的第一个 Skill（12/2）

<table width="709">
  <tr>
    <td align="center" width="177" height="181" nowrap>
      <br>
      🗺️<br>
      <b>课程地图</b><br>
      <sub>第 1 组<br>AI 课程地图平台</sub><br>
      <a href="projects/group-01/se-module-spec-analysis/">看作品&nbsp;→</a>
      <br><br>
    </td>
    <td align="center" width="177" height="181" nowrap>
      <br>
      📄<br>
      <b>中译中</b><br>
      <sub>第 2 组<br>从科研台账看全貌</sub><br>
      <a href="projects/group-02/zhong-yi-zhong/">看作品&nbsp;→</a>
      <br><br>
    </td>
    <td align="center" width="177" height="181" nowrap>
      <br>
      🧠<br>
      <b>心理陪伴</b><br>
      <sub>第 3 组<br>先听你说，再给一步</sub><br>
      <a href="projects/group-03/psychological-companion/">看作品&nbsp;→</a>
      <br><br>
    </td>
    <td align="center" width="177" height="181" nowrap>
      <br>
      🩺<br>
      <b>社区随访卡</b><br>
      <sub>第 4 组<br>血管健康 AI 辅助科研</sub><br>
      <a href="projects/group-04/vascular-visit-views/">看作品&nbsp;→</a>
      <br><br>
    </td>
  </tr>
</table>

**这一天各组做了什么**

- **第 1 组 · 课程地图**（AI 课程地图）：模块负责人要判断一门课在融合式教育（SE）上做到了哪一层、还能怎么改，但规格文本和指南准则之间隔着大量逐条比对。他们做了一个「SE 模块规格分析」Skill：读入任意模块规格，对照 SE 实践指南（Part 1 V2.0）的六特征、四维度、五级描述逐项找证据，严格区分「规格里写的要求」和「学生实际做到的证据」，给模块负责人产出带页码定位、可核查的简短反馈与改进建议，证据不足就不硬定级。文件夹里有 [`SKILL.md`](projects/group-01/se-module-spec-analysis/SKILL.md)、带页码依据的 [`se-framework.md`](projects/group-01/se-module-spec-analysis/references/se-framework.md)、指南原文 PDF 和反馈模板。接着用真实模块规格跑通、打磨反馈质量。
- **第 2 组 · 中译中**（科技成果转化）：技转要快速判断一篇研究值不值得转、能落到什么产品，但论文满是细分方向的黑话。他们做了一个「中译中」Skill——读完全文，按文件内容／技术主题／研究领域／业界新鲜度／适用产品与产业范围五个主题，写成业界看得懂的中文判断；严格区分原文与推断，关键数字交叉核对。文件夹里有 [`SKILL.md`](projects/group-02/zhong-yi-zhong/SKILL.md) 和自带的纯标准库 PDF 全文提取脚本 [`extract_pdf.py`](projects/group-02/zhong-yi-zhong/scripts/extract_pdf.py)。接着用真实论文跑通、打磨解读质量。
- **第 3 组 · 心理陪伴**：大学生面对学业压力、人际受伤、反刍和拖延，需要一个安全、不越界的情绪陪伴。他们搭了一个 4 场景 × 8 功能的模块化 Agent：安全策略和调用协议前置，按用户同意回应，不主动塞建议或练习。文件夹里有 [`SKILL.md`](projects/group-03/psychological-companion/SKILL.md)、架构／安全／理论映射等全套 docs、场景与功能规则、config 与 agents 配置。接着做真实对话测试和安全边界验证。
- **第 4 组 · 社区随访卡**（血管健康科研）：社区随访表里同一次访视可能重复上报，电话随访常有缺项，居民和医生需要看到不同的视图。他们做了一个「社区随访卡」Skill：读入全合成随访表（93 条上报），解释字段与单位、计算缺失比例、追查重复访视，按编号生成两种离线 HTML 卡——居民卡只展示已审核、能可靠定位的记录，医生核对卡保留全部原行、缺项与重复候选；每条被筛掉的上报都说明去向和原因，不引用未审核的测量值。文件夹里有 [`SKILL.md`](projects/group-04/vascular-visit-views/SKILL.md)、纯标准库脚本 [`visit_quality.py`](projects/group-04/vascular-visit-views/visit_quality.py)、合成数据 [`visits.csv`](projects/group-04/vascular-visit-views/visits.csv)、六张居民／医生示例卡、[数据体检报告](projects/group-04/vascular-visit-views/数据体检.md)和样本目录。还记录了一次真实迭代：S008 从「暂无可展示记录」改为明确说明 2 条上报各自的处理原因。接着请社区医生确认冲突字段的展示规则。

### Day 2 · 用规格做出一个能验收的原型（12/9）

四组均已提交本课材料。第 1 组交了功能规格和验收用例，原型与实测待补。第 2、3、4 组已交可运行原型。

<table width="709">
  <tr>
    <td align="center" width="177" height="181" nowrap>
      <br>
      🗺️<br>
      <b>课程地图</b><br>
      <sub>第 1 组<br>AI 课程地图平台</sub><br>
      <a href="projects/group-01/se-module-analysis-sdd/README.md">看规格&nbsp;→</a>
      <br><br>
    </td>
    <td align="center" width="177" height="181" nowrap>
      <br>
      📄<br>
      <b>科研画像</b><br>
      <sub>第 2 组<br>从科研台账看全貌</sub><br>
      <a href="projects/group-02/teacher-research-profile/">看作品&nbsp;→</a>
      <br><br>
    </td>
    <td align="center" width="177" height="181" nowrap>
      <br>
      🧠<br>
      <b>学业压力</b><br>
      <sub>第 3 组<br>先听你说，再给一步</sub><br>
      <a href="https://github.com/XJTLU-AOA-TECH/fde-training-learner/blob/a32595eebffb657f4cc7d2bf9170bb624a45ba86/projects/group-03/exam-anxiety-chatbot/README.md">看作品&nbsp;→</a>
      <br><br>
    </td>
    <td align="center" width="177" height="181" nowrap>
      <br>
      🩺<br>
      <b>双表合并</b><br>
      <sub>第 4 组<br>血管健康 AI 辅助科研</sub><br>
      <a href="projects/group-04/day2-merge/README.md">看作品&nbsp;→</a>
      <br><br>
    </td>
  </tr>
</table>

**这一天各组做了什么**

- **第 1 组 · 课程地图** 把模块负责人的课程审阅拆成[四份功能规格](projects/group-01/se-module-analysis-sdd/README.md)，覆盖上传课程说明、核对原文证据、补充材料后重新评估、重开历史记录。[验收示例](projects/group-01/se-module-analysis-sdd/slices/01-upload-and-analyse.md#worked-acceptance-example)用两版校园导视任务检验系统能否区分「要求学生做」和「有评分证据支持」。原型实现和实测验收待补。
- **第 2 组 · 科研画像**（科技成果转化）用虚构台账做了可离线打开的教师科研画像，展示成果分布、可对账的明细和数据完整性提示。作品按[规格 v0.4](projects/group-02/teacher-research-profile/教师科研画像-SDD规格.md)呈现事实，缺失字段显示「未登记」，有记录且数值为零时显示 0。[交付与交接说明](projects/group-02/teacher-research-profile/交付与交接说明.md)列出原型运行方法及验收记录，包括正式用例 11/11、独立一致性审计 28/28、DOM 仿真 6/6 和学员浏览器手动复核。
- **第 3 组 · 学业压力陪伴**从第 1 课的心理陪伴方案里选了考试、论文和汇报前的压力场景，做成可离线运行的 Python 命令行原型。例如，学员说「明天要做汇报，我觉得自己肯定会讲砸」，原型先回应紧张和担心，再最多问一个开放式问题。换成客观的学科问题时，原型不启动陪伴流程。[场景规格](https://github.com/XJTLU-AOA-TECH/fde-training-learner/blob/a32595eebffb657f4cc7d2bf9170bb624a45ba86/projects/group-03/exam-anxiety-chatbot/specs/001-exam-anxiety-chatbot/spec.md)写明了这些边界，[运行与验证说明](https://github.com/XJTLU-AOA-TECH/fde-training-learner/blob/a32595eebffb657f4cc7d2bf9170bb624a45ba86/projects/group-03/exam-anxiety-chatbot/specs/001-exam-anxiety-chatbot/quickstart.md)提供 7 个可复验场景，仓库里的 87 项自动化测试已通过复验。
- **第 4 组 · 社区检查双表合并**处理手抄登记表和设备检查表对不上的问题。两侧读数不一致时，[离线网页](projects/group-04/day2-merge/01-成品页面/两表合并.html)会同时保留两边原值，把这条记录送去人工核对，再把选择和修改记录随原表一起导出 Excel。[当前规格](projects/group-04/day2-merge/02-规格/规格-当前版.md)写明了同号重复、缺采集号等情况的处理规则。用内置合成样例复验时，页面显示 38 条合并记录、10 条待审核记录，并成功导出工作簿。[自测记录](projects/group-04/day2-merge/04-验收与记录/自测记录.md)保留了旧版的逐项结果和当前版的抽查范围。

### Day 3 · 产品设计：从能运行到他人能用（12/16）

<table width="709">
  <tr>
    <td align="center" width="177" height="181" nowrap>
      <br>
      <sub>待提交</sub>
      <br><br>
    </td>
    <td align="center" width="177" height="181" nowrap>
      <br>
      <sub>待提交</sub>
      <br><br>
    </td>
    <td align="center" width="177" height="181" nowrap>
      <br>
      🧠<br>
      <b>心语心流</b><br>
      <sub>第 3 组<br>先听你说，再给一步</sub><br>
      <a href="projects/group-03/exam-anxiety-chatbot/docs/layouts/home.md">看作品&nbsp;→</a>
      <br><br>
    </td>
    <td align="center" width="177" height="181" nowrap>
      <br>
      🩺<br>
      <b>社区检查工作台</b><br>
      <sub>第 4 组<br>血管健康 AI 辅助科研</sub><br>
      <a href="projects/group-04/day3-workbench/README.md">看作品&nbsp;→</a>
      <br><br>
    </td>
  </tr>
</table>

**这一天各组做了什么**

- **第 1 组、第 2 组**：第三课尚未提交。
- **第 3 组 · 心语心流**（学业压力陪伴）第三课交了一整套产品设计文档：[需求说明](projects/group-03/exam-anxiety-chatbot/docs/proposal.md)写清首页心情打卡、场景列表、聊天页的范围（F1–F7），[技术设计](projects/group-03/exam-anxiety-chatbot/docs/design.md)定为 React + Vite + TypeScript、真实模型经轻量密钥代理、打卡只存浏览器本地，并配了[首页](projects/group-03/exam-anxiety-chatbot/docs/layouts/home.md)、[场景](projects/group-03/exam-anxiety-chatbot/docs/layouts/scenarios.md)、[聊天](projects/group-03/exam-anxiety-chatbot/docs/layouts/chat.md)三份版式和[安全策略](projects/group-03/exam-anxiety-chatbot/docs/SAFETY_POLICY.md)（危机信号优先处理，给出 12356 热线）。[CHANGELOG](projects/group-03/exam-anxiety-chatbot/CHANGELOG.md) 记录当天从脚手架到 mock 上游下 E2E 16/16 通过；真实模型服务开通、依赖升级、源码入库仍待处理。
- **第 4 组 · 社区检查工作台**在第二课「双表合并」基础上做导航与反馈改进：此前从个人档案进总表会切换左侧栏目、进到单指标对照后难以原路返回；新版在居民详情保留四个标签，面包屑显示当前位置，返回按钮标明上一站，来源与人工选择放在右侧面板，保留原来的双表配对、逐项审核和导出流程。[单文件离线原型](projects/group-04/day3-workbench/index.html)已用 Edge 试走查档→原行、导航返回和补录选值；同伴独立试用、完整导出回归与跨批次档案仍待验证，规格与证据见[验收记录](projects/group-04/day3-workbench/specs/06-验收记录.md)。

### Day 4 · 第 4 课（12/23）

材料在每次开课前发布，各组的部署届时在这里展示。

## 公开口径

- 进本库的材料均经讲师脱敏放行：不含内网地址、密钥、第三方隐私。
- 不承诺证书、学分、生产上线、商业成功。

## 许可

MIT © 2026 FDE Lab · XJTLU-AOA-TECH，见 [LICENSE](LICENSE)。
