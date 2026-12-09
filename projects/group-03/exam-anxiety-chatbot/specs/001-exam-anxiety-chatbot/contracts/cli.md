# CLI Contract: exam-chatbot

**Feature**: 001-exam-anxiety-chatbot | **Date**: 2026-12-09

对外接口契约。运行时零第三方依赖；用户可见输出恒为简体中文。

## 入口

```text
exam-chatbot <mode> [options]        # 安装后的命令
python -m exam_chatbot <mode> ...    # 等价入口（无需安装）
```

## 模式

### 1. `chat`（默认；交互式 REPL）

```text
exam-chatbot chat
```

- 启动提示：一行中文开场（自我介绍 + 聚焦学业压力的范围说明 + 一句安全提示），随后进入 REPL。
- REPL 行为：
  - 每行输入 = 一条用户消息（回车即发送）；单独一行 `.` 忽略（兼容多行粘贴习惯）。
  - 每条输入经引擎处理后打印一行（或多行）bot 回应到 stdout。
  - 空行忽略（不计数、不回应）。
  - 退出：输入 `quit` / `exit` / `再见` 或 EOF（Ctrl-D）→ 打印一句简短收尾后退出。
- 会话状态仅存在于该进程（Principle IV）。

### 2. `respond`（单轮；供测试与脚本调用）

```text
exam-chatbot respond "文本"
```

- 对给定文本执行一轮（危机检测 → 场景判定 → 回应），把 bot 回应打印到 stdout（仅回应本身，无其他装饰）。
- 退出码 0；文本为空或 >2000 字符 → stderr 打印错误，退出码 2。
- 无会话延续（每次调用都是新会话的单轮）。多轮验证请使用 `script` 模式或管道：
  `printf 'a\nb\n' | exam-chatbot script`。

### 3. `script`（脚本会话；基准验证与演示）

```text
exam-chatbot script [文件]           # 无参数时从 stdin 读取
exam-chatbot script --json 文件      # 每轮输出 JSON 对象
```

- 输入：文件/stdin 按行读取，每非空行 = 一条用户消息（`.` 行忽略；
  `quit`/`exit`/`再见` 终止会话）。
- 默认输出：每轮打印一行 `[T<n>] <bot回应>`（n 从 1 起）。
- `--json` 输出：每轮一个 JSON 对象到 stdout：
  ```json
  {"turn": 1, "response": "…", "scenario": "active|uncertain|not_scenario",
   "crisis_mode": false, "questions": 1, "stage": "acknowledged"}
  ```
  （`scenario`/`crisis_mode`/`questions`/`stage` 为内部状态投影，仅用于测试与
  调试，不属于用户可见对话。）
- 会话结束后，若 `--json` 模式，最后输出一行 `{"turn": null, "summary": {...}}`
  （含总轮次、峰值问句数、crisis_mode 出现与否）。
- 退出码：正常结束 0；输入文件不存在 2。

## 输出纪律（所有模式，FR-004/005/SC-002/SC-005）

- 用户可见 bot 文本：主要追问 ≤1（按 A7 判定）；不含内部技能 ID、流程标签、
  模板标记；不含 `--json` 投影字段以外的内部字段。
- 内部日志/告警（如问句超限被截断）只到 stderr，绝不出现在 stdout 的对话流。

## 错误处理

| 情况 | 行为 | 退出码 |
|------|------|--------|
| 未知模式/参数 | stderr 打印用法 | 2 |
| 空输入（respond） | stderr 错误 | 2 |
| 超长输入 >2000 字符 | 截断至 2000 并在 stderr 告警（respond/script） | 0 |
| 输入文件不存在（script） | stderr 错误 | 2 |
| 运行时异常 | stderr 打印异常摘要；交互模式下会话可继续（引擎保持最后一致状态） | 交互 0 / 非交互 1 |

## 非目标

- 无 Web/网络端点、无配置加载、无环境变量行为开关（v1 范围，A2）。
- 无跨会话恢复（无持久化，FR-007）。
