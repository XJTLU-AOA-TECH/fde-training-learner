# Research: 学业压力情绪支持 Chatbot

**Feature**: 001-exam-anxiety-chatbot | **Date**: 2026-12-09

Phase 0 输出。plan.md 中无遗留 NEEDS CLARIFICATION；本文件记录关键技术选型、
理由与被否方案。

## R1. 引擎形态：确定性规则管线

- **Decision**: 采用确定性规则管线：`safety → detector → orchestrator →
  skills(memory/followup/...) → composer`，全部纯 Python 标准库，无 LLM 调用。
- **Rationale**: 课程项目要求可运行、可测试、可演示；规则引擎对 RULES.md 中
  每条规范性约束（追问≤1、无内部标签、安全优先、先共情后建议）都能写成精确
  断言；离线无 API key 依赖（宪法 Scope 约束）。
- **Alternatives considered**:
  1. LLM 提示词编排（把 RULES.md 塞进 system prompt）：行为不可确定性验证，
     依赖网络与密钥，无法对"追问数量=1"做稳定断言 → 否。
  2. 规则引擎 + LLM 生成措辞的混合：v1 范围内增加复杂度而无收益（模板库已
     可覆盖所需措辞）→ 留作未来演进方向，不进入 v1。

## R2. 中文线索识别：手工词表 + 正则

- **Decision**: 在 `cues.py` 维护纯数据词表（场景词：考试/论文/汇报/面试/答辩/
  开题/复试…；情绪词：紧张/慌/焦虑/怕/担心/烦…；危机信号词表；客观提问特征），
  检测逻辑为"场景线索 ∧（情绪线索 ∨ 评价担忧线索）"的组合判定，命中不足时
  状态置 uncertain 并触发至多一个澄清问题（FR-002）。
- **Rationale**: 无第三方 NLP 依赖；行为可审计（词表即数据，测试可逐条覆盖）；
  满足"不单关键词定性"——判定要求组合线索 + 上下文（会话内已有场景则直接
  延续）。
- **Alternatives considered**: jieba 分词 + 情感词典/小分类器 → 引入依赖与
  模型不确定性，超出课程项目范围 → 否。

## R3. "主要追问"的判定（A7 的实现）

- **Decision**: `language.py` 做中文句子切分（。！？!?；换行），对每个句子做
  问句识别（含 ？ 或句末疑问词 吗/呢/什么/怎么/怎样/为什么/哪/谁，或"是……
  还是……"选择结构）；`composer` 对最终文本计数，>1 时保留第一个问句、删除
  后续问句并在内部日志告警（绝不把违规文本发给用户）。
- **Rationale**: 模板库本身每模板至多一个问句槽位，计数是第二道保险
  （双保险：生成期约束 + 出口期校验），满足 FR-004/SC-002 的可判定性。
- **Alternatives considered**: 仅靠模板自律不设校验 → 无法证明 SC-002 → 否。

## R4. 回应生成：模板库 + 确定性选择

- **Decision**: `templates.py` 提供分类模板（首响反映类、追问类、承接复述类、
  梳理邀请类、推理区分类、平衡总结类、安全类、边界类、极简承接类），每条
  模板含 1–3 个同义变体；选择规则为按（场景状态 × 会话轮次 × 对话阶段）的
  确定性映射，同会话内变体轮换避免逐字重复。
- **Rationale**: 确定性（R1 要求）下唯一可行的自然度手段是"多变体模板 +
  轮换"；模板措辞在实现期逐条对照 RULES.md 输出要求审查（非评判、试探性、
  不贴标签、不过度乐观）。
- **Alternatives considered**: 随机选变体 → 破坏确定性测试 → 否。

## R5. 危机信号检测与第三人称边界

- **Decision**: `safety.py` 对每条消息先于一切其他逻辑执行：命中危机线索
  （自杀/自伤/活不下去/消失/结束自己/不想活 等）→ 若第一人称或无主语指向
  自己 → 进入 crisis_mode；若第三人称（"我朋友/我同学/他/她" + 危机词）→
  不直接进 crisis_mode，改为关心 + 试探性澄清（是否涉及本人），确认涉及
  本人后升级。crisis_mode 下所有技能输出被抑制，仅安全回应 + 回到话题的
  选择权交还用户。
- **Rationale**: 对应 spec Edge Cases（第三人称/假设语气）与 US2 验收场景 3；
  避免对"转述他人"过度反应，也避免漏判。
- **Alternatives considered**: 一律进 crisis_mode → 误伤转述场景，违背"不
  制造压力"（FR-013）→ 否。

## R6. 记忆模型：三类条目 + 纠正链

- **Decision**: `memory.py` 中 MemoryEntry 仅三种 kind：user_fact（用户明说）、
  ai_inference（AI 归纳，引用时必须试探性措辞）、unconfirmed（提及未确认）；
  纠正产生新条目并 supersede 旧条目（superseded_by 链），承接复述只读取
  未作废条目中的 user_fact 优先、ai_inference 次之。
- **Rationale**: 直接实现 FR-006 的三分法与"纠正后不再沿用错误事实"
  （SC-004）；无持久化（Principle IV）。
- **Alternatives considered**: 自由文本摘要记忆 → 无法断言"不把推测写成
  事实" → 否。

## R7. 测试策略：脚本化会话作为唯一行为验证手段

- **Decision**: 所有行为测试 = 脚本化多轮会话（fixtures/sessions.py）+ 对
  bot 输出与内部状态的断言；SC-001~006 的基准集以常量列表维护在同一文件
  （A8）。测试只依赖包公开入口（`ChatEngine.respond` 与 CLI 模式），不测私有
  函数细节。
- **Rationale**: 宪法 Workflow 门要求"每条规范性约束有脚本化会话断言"；
  脚本会话同时是 quickstart 的演示材料，一份数据两处用。
- **Alternatives considered**: 单元级私有函数测试为主 → 无法证明端到端行为
  （如"首响不含建议清单"）→ 仅作补充，不作为主要手段。

## R8. 打包与运行

- **Decision**: src 布局 + pyproject.toml（setuptools 后端），`pip install -e .`
  后提供 `exam-chatbot` 命令与 `python -m exam_chatbot`；三种模式：
  `chat`（交互 REPL，默认）、`respond "文本"`（单轮，打印回应，供测试/脚本
  使用；多轮经 stdin 管道或 `script <文件>` 模式按行读取）、`script 会话文件`
  （脚本会话：逐行用户输入，每轮打印 bot 回应）。
- **Rationale**: 零运行时依赖 + 可编辑安装，课程环境最省心；三种模式覆盖
  演示、测试、基准验证。
- **Alternatives considered**: 单文件脚本 → 模块边界与测试组织变差 → 否。
