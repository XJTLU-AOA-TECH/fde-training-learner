# Agent 接入与运行说明（平台无关）

## 目录
- `skills/scenario-*`：场景识别与调度
- `skills/function-*`：单项功能执行
- `docs/SAFETY_POLICY.md`：最高优先级安全规则
- `docs/CALLING_PROTOCOL.md`：调用协议
- `config/skill_registry.json`：机器可读注册表
- `tests/TEST_CASES.md`：验收用例

## Agent 系统指令建议
1. 启动时读取 `docs/SAFETY_POLICY.md` 与 `docs/CALLING_PROTOCOL.md`。
2. 识别用户意图，选择一个主场景；必要时可标记次场景。
3. 按场景 Skill 中的功能映射按需调用，不要机械调用全部八项功能。
4. 一次只推进一个最有帮助的步骤；先接住情绪，不急于建议。
5. 安全规则优先于所有场景和功能 Skill。
6. 不具备文件读取/工具调用能力的平台，必须明确说明当前仅能参考已提供的规则，不能声称已自动加载 Skill。

## 本地验收
运行：
`python3 scripts/archive.py outputs/demo-response.md --note "S01演示"`
脚本会生成 `archive/EV-0001.md` 与 `archive/index.csv`，并记录 SHA256。
每次纠正后，修改相应 RULES.md，并将修订版作为新证据再次存档。
