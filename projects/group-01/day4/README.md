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
| 课堂部署 | Docker 引擎未连通，hello-world 和 demo 构建尚未通过。无已验证网址或二维码，跨设备任务及纸质试扫待完成 |

## 部署交接

- Node.js 24、浏览器 JavaScript 和 PDF.js。SQLite 内嵌，无独立数据库服务。
- Dockerfile.workspace 对应完整服务。生产容器监听 0.0.0.0:18766。Compose 仅映射到宿主机回环端口 18767，需可信身份代理、HTTPS 的 PUBLIC_ORIGIN 和运行时 GATEWAY_SECRET。课堂 HTTP 直连条件尚不满足，先展示项目进展。
- 可选分析网关使用 SE_ANALYSIS_URL 和 SE_ANALYSIS_KEY。原生响应为 se-review-v1。设置 SE_CHAT_MODEL 可试用聊天接口转换，仍需通过报告及引文校验。仅在获批环境中使用，禁止提交密钥或真实资料。
- 本机默认写入用户主目录的 .se-review-local。生产使用命名卷 review_data 挂载 /data，保留账号、PDF、提取文本及历史报告。代码可从 Git 恢复，数据须另行授权备份。随附 [PDF.js 许可](../site/vendor/LICENSE)。

