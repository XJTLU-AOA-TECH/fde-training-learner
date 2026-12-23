# Group 01 · SE Module Review | 2026-12-23

教师审阅课程说明书时，PDF 表格的提取顺序可能与原页不同。此原型让教师核对逐页文本、保存课程信息并回看原件。分析建议仍需教师判断。

## 本地复现

在学员库根目录打开终端，使用 Node.js 24。前端使用随附的 PDF.js，服务端只使用 Node 内置模块，无需 npm install。

~~~sh
cd projects/group-01
node server/preflight.mjs
node server/local.mjs
~~~

1. 打开 http://127.0.0.1:18766/#/login ，选择 Create local account。用虚构用户名和独立测试密码，不使用校园账号。
2. 在 New review 选择 [sample.pdf](sample.pdf)，点击 Check PDF text。核对 DEMO101 及 Assessment 段落。扫描件暂不支持 OCR。
3. 填入 DEMO101 和 Campus Design，选择 Save PDF and continue。在 My reviews 重新打开，检查 PDF 原件。演示后可删除测试记录。Ctrl+C 停止服务。
4. 本地默认关闭分析。Example review 仅展示虚构报告。将 [poster.json](poster.json) 导入[课程离线工具](../../../day4/poster/offline.html)可编辑双语文案。请先下载 HTML 再打开。

## 迭代与验收

在[原有课程分析规格](../se-module-analysis-sdd/README.md)基础上补交本地工作区、合成样例和自动化测试。可在 group-01 目录运行下面的命令。

| 检查 | 当前证据 |
| --- | --- |
| node server/preflight.mjs | 本地文件及规则预检通过 |
| node tests/accounts.mjs | 登录、保存、退出、账户隔离、重新打开及删除通过 |
| node tests/reviews.mjs | PDF 回读、复评重试、引文检查、冲突及重启恢复通过。分析响应来自模拟服务 |
| node tests/production.mjs | 模拟身份代理、来源检查、所有权及快照恢复通过 |
| 真实模型 | 接口连接超时，未确认鉴权或报告质量 |
| Docker 课前检查 | 第 1 组已确认至少一台电脑通过。hello-world 输出 Hello from Docker!，课程 demo 构建成功，两项退出码均为 0 |
| 本地容器访问 | 课程 demo 和本组项目介绍页分别返回 HTTP 200，介绍页标题包含 SE Module Review |
| 校园部署 | 尚无已验证的校园网址或二维码。跨设备任务及纸质试扫待完成 |

## 部署交接

- Node.js 24、浏览器 JavaScript 和 PDF.js。SQLite 内嵌，无独立数据库服务。
- Dockerfile.workspace 对应完整服务。生产容器监听 0.0.0.0:18766。Compose 仅映射到宿主机回环端口 18767，需可信身份代理、HTTPS 的 PUBLIC_ORIGIN 和运行时 GATEWAY_SECRET。课堂 HTTP 直连条件尚不满足，先展示项目进展。
- 可选分析网关使用 SE_ANALYSIS_URL 和 SE_ANALYSIS_KEY。原生响应为 se-review-v1。设置 SE_CHAT_MODEL 可试用聊天接口转换，仍需通过报告及引文校验。仅在获批环境中使用，禁止提交密钥或真实资料。
- 本机默认写入用户主目录的 .se-review-local。生产使用命名卷 review_data 挂载 /data，保留账号、PDF、提取文本及历史报告。代码可从 Git 恢复，数据须另行授权备份。随附 [PDF.js 许可](../site/vendor/LICENSE)。


## 第 1 组项目介绍页与 A2 海报

- [查看单页双语海报 PDF](Group01-A2.pdf) · [可编辑的介绍页 HTML](showcase/index.html)。下载整个 showcase 目录后双击 index.html 查看。GitHub 文件页显示源代码。
- 当前版本用于项目进展展示。已在本地网页服务检查手机与桌面布局。PDF 为单页 A2 竖版，未做实物试扫。组内个人分工未确认，仅列小组共同成果。
- 2026-12-23 复测：重启后 WSL 2 和 Docker Engine 29.10.2 正常运行。Docker Hub 直连超时，改从 AWS Public ECR 的 Docker 官方镜像库下载 hello-world:latest 和 python:3.12-slim，在本地添加对应标签后运行课程原命令。未改动课程 Dockerfile。
- 介绍页镜像 group01-preview:local 已在本机构建并启动。测试只验证了静态介绍页，不涉及完整应用、真实 AI 分析或校园网发布。

在学员库根目录执行以下命令可复测课程要求的两项检查。

~~~sh
docker run --rm hello-world
cd day4/demo
docker build --platform linux/amd64 -t fde-day4-preflight:local .
~~~

从学员库根目录运行以下命令，访问 http://127.0.0.1:18080/ 。此镜像只包含介绍页与标志，不提供登录、上传或分析功能。

~~~sh
cd projects/group-01/day4/showcase
docker build --platform linux/amd64 -t group01-preview:local .
docker run --rm -p 127.0.0.1:18080:8000 group01-preview:local
~~~

按[课程操作单](../../../day4/操作单.md)使用第 1 组授权配置发布介绍页，容器端口为 8000。取得真实 URL 后，先在校园网另一台设备打开，再将二维码和完整网址加入 HTML，重新发布并导出 PDF。请未参与修改的同伴只看介绍页，说出一项已经验证的功能和一项仍待验证的功能。应用独立试用与纸质试扫另行记录。
