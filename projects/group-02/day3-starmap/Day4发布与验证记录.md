# Day4 发布与验证记录 · 科创画像 · 星图

> 2026-12-23 课堂 · 第 2 组（group2）· 发布人：本机 AI 工作台代跑，学员在旁
> 构建目录：`_local/day4-prep/starmap-release/`（干净发布目录，仅 `index.html` + `Dockerfile`）
> 源文件：`projects/group-02/day3-starmap/科创画像-星图-教学演示.html`（复制为 `index.html`；v1 SHA256 前缀 `ABE2767CCF020CCD`，v2 文案更新后 `F571C55E08EAD7EA`）

## 一、四行交付记录

| 项 | 实际结果 |
|---|---|
| **版本与实际 URL** | **最新 v2**：镜像 `10.7.88.146:5000/fde-group2:v2`（17:08 文案更新后重新发布；digest `sha256:ef4d62755d65c546bc1e46c862f53d43ada2aea430fb1744d17ba61e0ff4ff18`）；v1 为 14:59 首次发布。receiver 回执 `ok:true`；**https://fde.xjtlu.edu.cn:8002/** |
| **应用／介绍页状态** | **可体验应用 / Live**（HTTPS，校园网内访问）；`mode: single`，`container_port: 8000`，`127.0.0.1:8002->8000/tcp` |
| **同伴实际操作与结果／缺口** | 学员反馈**已打开并可试用**（15:17）；未逐步记录最小任务。建议请一位未参与修改的同伴按此再走一遍：默认「教师列表」→ 点「教师 01」看介绍 → 返回 → 切「领域星图」→ 点实线看合作依据 |
| **海报文件及实物试扫** | **最新 v3（17:08 更新为「科创画像，赋能产学研合作」+ 新线上截图）**：`poster-v3/index.html`（可编辑）、`poster-v3/day4-poster-v3-A2.pdf`（1 页 A2）、`poster-v3/day4-poster-v3-preview.png`；v1 `poster/`、v2 `poster-v2/` 仅本机保留（未入库）。数字二维码已生成；**手机实扫与实物打印试扫未做** |

## 二、发布过程（实际命令与回执）

- 连接值来自下载文件夹的学员版连接卡（只取第二组）；本机存于 `_local/day4-prep/connection.local.env`（`.gitignore` 已忽略，不进镜像、不进 Git、未投屏）。令牌未回显、未写入本记录。
- Docker Engine 的 `insecure-registries` 已加入 `10.7.88.146:5000`，重启 Docker Desktop 后 `docker info` 可见；`registry-mirrors` 保留。
- 执行：`bash day4/skill/release/release.sh group2 "" v1 8000`（在 `_local/day4-prep/starmap-release/` 目录，Git Bash / PortableGit）。
- 回执原文（摘要）：

```json
{"ok": true, "url": "https://fde.xjtlu.edu.cn:8002", "mode": "single",
 "container_port": 8000, "logs": "",
 "ps": "fde-group2 | Up 1 second | 127.0.0.1:8002->8000/tcp"}
```

- 推送 digest：`sha256:db832f04df90ba9af25915f05e43700a9f71c3c3592dd6c81c79726cbe3c8e0b`。
- 构建用的 Dockerfile（干净发布目录内）：

```dockerfile
FROM python:3.12-slim
WORKDIR /site
COPY index.html ./index.html
EXPOSE 8000
CMD ["python3", "-m", "http.server", "8000", "--bind", "0.0.0.0"]
```

- 只打包了 `index.html`（v1 122,751 字节；v2 122,846 字节，内联全部样式、脚本与示例数据）；preview、verify、README、改进记录、验收记录均未进镜像。

## 三、线上实测（2026-12-23）

- `curl https://fde.xjtlu.edu.cn:8002/`：**HTTP 200**，122,751 字节，TLS 校验 0（证书有效），返回内容 SHA256 前缀 `ABE2767CCF020CCD` 与源文件一致。
- Chrome headless 实拍桌面 1440×1000：星图正常渲染（10 位教师、6 位有画像、4 位预留位、7 条关系；右侧读图指南）。
- 用本组 `verify/verify-ui.js` 改为线上 URL 复核：**33/36 通过**，3 项失败全部是「本地 file:// 验证口径用在 https 上」的差异：
  1. 桌面「零外部网络请求」：请求是文档自身 + `/favicon.ico`；
  2. 桌面「无控制台错误/警告」：仅 `/favicon.ico` 404，无应用脚本错误；
  3. 手机「零外部网络请求」：文档自身。
  - 功能类检查全部通过：桌面 16 项、手机 17 项，含 320 / 360 / 390 / 430px 列表与星图均无横向滚动、触控目标 ≥44px、触控点星→画像→返回、列表关系→合作交集→回列表、预留位、键盘可达等。
  - 说明：项目原记录的 36/36 是本地 file:// 自测结果；线上只多了页面自身请求和 favicon 404，没有第三方外链或新脚本错误。
- 手机 390×844 真实移动仿真（Chrome 设备仿真 + 触摸 + 微信 UA）：默认教师列表首屏、可切领域星图；**不是真机微信实测**（与项目原验收口径一致）。
- 遗留：`/favicon.ico` 404（不影响功能，未为本轮改动重发 v2）；真机微信、手机实扫、实物打印试扫仍待做。

## 四、海报（离线工具生成，含真实 URL 二维码）

- 文件：`poster/day4-poster.html`（580,080 字节，可编辑，重新打开后标题/URL/状态/二维码仍在）、`poster/day4-poster-A2.pdf`（919,600 字节，**1 页**，MediaBox 1191.12 × 1684.08 pt ≈ A2 竖版）、`poster/day4-poster-preview.png`（1600×2400）。
- 状态：**可体验应用 / Live**；二维码内容 `https://fde.xjtlu.edu.cn:8002/`（由离线工具用已验证 URL 生成；**未用手机实际扫码解码，也未实物打印**）。
- 文案要点：10 位示例教师（6 位有画像、4 位预留位）、7 条关系；同一份 HTML 桌面看星图、手机看列表；教学简化版、全部虚构、不接真实数据、无账号/导出；桌面+手机自动验证 36/36（本地自动验证口径，见上）。
- 版本日期：v1 · 2026-12-23。

## 五、待补 / 未验证

- [ ] 学员已打开并可试用（15:17 反馈）；独立同伴用手机在校园网逐步走最小任务并记录结果，仍待补。
- [ ] 手机实际扫码（数字版）与 A2 实物打印后的最终尺寸试扫。
- [ ] 真机微信内置浏览器实测（项目原记录同样标为未验证）。
- [ ] 是否提交本轮新增文件到 Git（Dockerfile / 发布记录 / poster 目录）。

## 六、海报 v2（2026-12-23 15:25，按课堂反馈重做）

- **反馈**：v1 海报内容太丑、不说人话；要求调整、扩充内容、必须说人话。
- **v2 文案**：全部改口语化，扩成「谁的问题（含我们想做的事）→ 怎么看这张图（三步）→ 做到了什么（数字看板）→ 还没做到 / 下一步 → 谁会用到 → 团队 → 核心收获」，中英成对；把「悬停 / 领域星云 / 合作交集」等术语换成「鼠标停上去」「金色实线」「两人一起发表的论文、做过的项目」等说法，并保留「光点大小不是排名」这句提醒。
- **v2 视觉**：主栏加入**线上实拍桌面截图**（`desktop-live.png`，来自 https://fde.xjtlu.edu.cn:8002/ 实际打开）、右侧加入**手机列表截图**（`mobile-list.jpg`，线上 390×844 移动仿真）、4 个数字看板（10 位示例教师 / 6 位可点开完整介绍 / 7 条合作 / 36/36 自动检查）、三步编号说明、二维码与真实 URL、团队与页脚声明。
- **文件**：`poster-v2/index.html`（16.8 KB 可编辑）、`poster-v2/day4-poster-v2-A2.pdf`（2,447,667 字节，**1 页**，MediaBox 1191.12 × 1684.08 pt ≈ A2 竖版）、`poster-v2/day4-poster-v2-preview.png`（1600×2245）；同目录带 `desktop-live.png`、`mobile-list.jpg`、`fde-lab-logo.png`、`qr.svg`。
- **二维码**：仍编码 `https://fde.xjtlu.edu.cn:8002/`（沿用 v1 已验证 URL 生成的 QR SVG，同一字符串）；未手机实扫、未实物打印。
- **检查**：Chrome 打印媒体测量 `.poster` 高 2245px = 内容高 2245px（无纵向溢出），卡片/标题/页脚无横向溢出（装饰性斜条除外，被 `overflow:hidden` 裁切）；PDF 1 页 A2。
- **保留**：v1 文件仍在 `poster/`（旧版默认模板，本机保留未入库）；最新版以 `poster-v3/` 为准。

## 七、海报 v3（2026-12-23 15:30，发布海报风格重做）

- **反馈**：v2 仍太像报告、文字太多；要抓住眼球，视觉化、UI 化，参考 Grok AI / Claude 发布海报的感觉。
- **做法**：深色星空背景（`stars.svg` + 紫/金渐变光晕）＋超大标题「谁和谁在合作，点开就看。」＋真实产品截图当主视觉（浏览器窗口里的线上桌面星图，右上叠手机名单截图）＋四个数据大字＋三张动作卡＋荧光绿大扫码区。文字压到最少：没有大段正文，只留标题、标签、三步短句与 CTA。
- **文件**：`poster-v3/index.html`、`poster-v3/day4-poster-v3-A2.pdf`（3,168,535 字节，**1 页**，MediaBox 1191.12 × 1684.08 pt ≈ A2 竖版）、`poster-v3/day4-poster-v3-preview.png`（1600×2245）；同目录 `desktop-live.png`（线上桌面实拍）、`mobile-list.jpg`（线上 390×844 移动仿真）、`qr.svg`、`stars.svg`、`fde-lab-logo.png`。
- **检查**：Chrome 打印媒体测量 `.poster` 高 2245px = 内容高 2245px、宽 1587px = 内容宽 1587px，无溢出；PDF 1 页 A2；图片全部加载。
- **文案要点（短句）**：10 位示例教师 / 6 份完整介绍 / 7 条合作线 / 36/36 项自动检查；点光点→看老师，点金线→看成果，手机打开→先看名单；状态「● LIVE · 可体验应用」，二维码仍编码 `https://fde.xjtlu.edu.cn:8002/`；页脚写明「光点大小只是示意，不是排名」与虚构/仿真边界。
- **保留**：v1、v2 仅本机保留（未入库）；**最新版以 `poster-v3/` 为准**。

## 八、主题纠正与 slogan（2026-12-23 15:33）

- **反馈**：本组主题是**生成科研画像、更好地进行产学研联合**，不是「看谁和谁在合作」。
- **主标题改为**：
  - 「**科研画像，让产学研联合**」
  - 副标：「**有图可看，有据可依。**」
- **配套文案同步改**：
  - 英文标题：Research profiles for industry–academia collaboration — see the people, the work, and the evidence.
  - 右侧中文：科研处、技术转移经理、企业合作方：先看懂一位老师，再谈合作。
  - 数字看板：「6 份科研画像 / research profiles」。
  - 三步：「点光点 → 看画像」「点金线 → 看合作」「手机打开 → 先看名单」。
  - CTA：「扫码，看一份科研画像。」
- **复检**：重渲染后 PDF 3,166,239 字节、1 页 A2、MediaBox 1191.12 × 1684.08 pt；无横向/纵向溢出；预览 1600×2245。文件仍为 `poster-v3/index.html`、`poster-v3/day4-poster-v3-A2.pdf`、`poster-v3/day4-poster-v3-preview.png`。
- **学员确认**：课堂反馈「这个可以」，**最终采用 `poster-v3/`**。

## 九、主题深化：产品文案与海报截图更新（2026-12-23 17:08）

- **反馈**：截图里的「先看领域，再看合作交集。」仍把重点放在老师之间的合作；主题应是 **「科创画像，赋能产学研合作」**，不是老师合作交际；**海报上的产品截图也要更新**。
- **产品源码改动**（`projects/group-02/day3-starmap/科创画像-星图-教学演示.html`）：
  - 主标题：`<h1>先看领域，再看<em>合作交集</em>。</h1>` → `<h1>科创画像，<em>赋能产学研合作</em>。</h1>`。
  - 顶部导航：`光线＝合作关系` → `光线＝科研合作`。
  - 操作提示：`点星团看画像 · 点光线看关系证据` → `点星团看科创画像 · 点光线看科研合作`（手机版同步）。
  - 图例：`实线＝有证据的合作交集` → `实线＝有证据的科研合作`。
  - 读图指南：标题改为「点星团，看科创画像；点光线，看合作依据。」；导语改为「先看懂一位老师，再谈产学研合作……」；第 03 条改为「查看科研合作……」；手机端说明同步。
  - 关系侧栏/读屏：`COLLABORATION / 合作交集` → `COLLABORATION / 科研合作`，aria/announce 中的「合作交集」全部改为「科研合作」「合作依据」。
  - 复查：源码里 `合作交集`、`先看领域` 均为 0 处；功能与数据逻辑未改。
- **验证**：
  - 本地 `verify/verify-ui.js` 重跑 **36/36 通过**（`verify-result.json` 与 `preview/*.jpg` 已由新页面重新生成）。
  - 重新发布：`run-release.sh v2` → 推送 digest `sha256:ef4d62755d65c546bc1e46c862f53d43ada2aea430fb1744d17ba61e0ff4ff18`；receiver 回执 `ok:true`、URL 不变；新容器 `fde-group2` 运行中。
  - 线上 `curl`：HTTP 200、122,846 字节、SHA256 前缀 `F571C55E08EAD7EA` 与源码一致；新标题存在，旧句 0 处。
  - 线上验证脚本：33/36（3 项仍是 file:// 口径差异：文档自身请求 + favicon 404），功能项全过。
- **海报更新**：
  - `poster-v3/desktop-live.png` 从 v2 线上重新截取（1440×1000，1,463,034 字节），截图里已是「科创画像，赋能产学研合作。」与新读图指南。
  - `poster-v3/mobile-list.jpg` 从 v2 线上 390×844 移动仿真重新导出（46,219 字节）。
  - `poster-v3/index.html` 文案改为：**「科创画像，赋能产学研合作 / 有图可看，有据可依。」**；英文改为 `Research profiles that empower industry–academia collaboration — see the people, the work, and the evidence.`；数字看板「6 份科创画像」；三步「点光点→看科创画像」「点金线→看科研合作」；CTA「扫码，看一份科创画像。」
  - 重新渲染：`day4-poster-v3-A2.pdf` 3,177,529 字节、1 页 A2（MediaBox 1191.12 × 1684.08 pt）；`day4-poster-v3-preview.png` 1600×2245；无溢出；二维码仍为 `https://fde.xjtlu.edu.cn:8002/`。
