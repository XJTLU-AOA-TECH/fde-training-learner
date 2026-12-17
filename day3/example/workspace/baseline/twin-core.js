/*
 * Week 3 teaching case: deterministic local state, not a live model service.
 * The owner confirmed these redacted first-person records for this teaching case.
 * No EASE platform data, network calls or storage access.
 */
(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.TwinCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const SCHEMA_VERSION = 3;
  const DATASET_ID = "linlin-self-records-2026-11-24";
  const LIMITS = Object.freeze({ claims: 100, evidence: 100, history: 100, json: 300000 });
  const STATUSES = new Set(["known", "pending", "corrected"]);
  const ID = /^[A-Z][A-Z0-9_-]{0,31}$/;
  const clone = (value) => JSON.parse(JSON.stringify(value));
  const plain = (value) => value !== null && typeof value === "object" &&
    !Array.isArray(value) && [Object.prototype, null].includes(Object.getPrototypeOf(value));
  const validISO = (value) => typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) &&
    !Number.isNaN(Date.parse(value)) && new Date(value).toISOString() === value;
  const validDate = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(`${value}T00:00:00.000Z`)) &&
    new Date(`${value}T00:00:00.000Z`).toISOString().slice(0, 10) === value;

  function createInitialState() {
    return {
      "schemaVersion": 3,
      "datasetId": "linlin-self-records-2026-11-24",
      "revision": 1,
      "profile": {
        "name": "杜琳琳",
        "role": "产品设计课程讲师",
        "about": "这是我的数字分身：用我本人确认的一条学习记录和一条工作记录，介绍正在学习和推进的事情。"
      },
      "evidence": [
        {
          "id": "E1",
          "collectedOn": "2026-11-24",
          "title": "学习记录 · Markdown 预览",
          "text": "我用 VS Code 打开 Markdown 文件时，起初看到的是源码，觉得格式不对。切换到预览视图后，理解了源码编辑与排版预览的区别，能够查看文档的格式效果。"
        },
        {
          "id": "E2",
          "collectedOn": "2026-11-24",
          "title": "工作记录 · 产品设计备课",
          "text": "我正在准备一节产品设计实践课。课程先介绍功能取舍、信息结构、UI、交互和软硬件设计，再通过数字分身案例演示实现过程。目前已有课件和备课材料，正在将案例调整为使用我本人确认的真实学习与工作记录。"
        }
      ],
      "claims": [
        {
          "id": "C1",
          "label": "学习记录",
          "text": "我已使用 VS Code 预览 Markdown，并理解了源码与预览的区别。",
          "status": "known",
          "evidenceIds": [
            "E1"
          ],
          "updatedAt": null,
          "correctedAt": null,
          "correctionReason": null,
          "reviewedAt": null,
          "reviewer": null
        },
        {
          "id": "C2",
          "label": "工作记录",
          "text": "我正在准备产品设计实践课，已有课件和备课材料，正在调整真人记录案例。",
          "status": "known",
          "evidenceIds": [
            "E2"
          ],
          "updatedAt": null,
          "correctedAt": null,
          "correctionReason": null,
          "reviewedAt": null,
          "reviewer": null
        }
      ],
      "history": []
    };
  }

  function validateImport(input) {
    const errors = [];
    let data = input;
    try {
      const encoded = typeof input === "string" ? input : JSON.stringify(input);
      if (typeof encoded !== "string" || encoded.length > LIMITS.json) {
        return { ok: false, state: null, errors: ["文件为空或超过演示数据大小上限。"] };
      }
      data = JSON.parse(encoded);
    } catch (_) {
      return { ok: false, state: null, errors: ["不是有效 JSON，请检查文件格式。"] };
    }
    function object(value, allowed, required, path) {
      if (!plain(value)) { errors.push(`${path} 必须是对象。`); return false; }
      for (const key of Object.keys(value)) {
        if (!allowed.includes(key)) errors.push(`${path} 包含未支持字段：${key}`);
      }
      for (const key of required) {
        if (!Object.prototype.hasOwnProperty.call(value, key)) errors.push(`${path} 缺少字段：${key}`);
      }
      return true;
    }
    function text(value, max, path, nullable = false) {
      if (nullable && value === null) return true;
      if (typeof value !== "string" || !value.trim() || value.length > max) {
        errors.push(`${path} 必须是 1–${max} 字符的文字。`); return false;
      }
      return true;
    }
    function array(value, max, path) {
      if (!Array.isArray(value) || value.length > max) {
        errors.push(`${path} 必须是最多 ${max} 项的数组。`); return false;
      }
      return true;
    }
    function uniqueId(value, used, path) {
      if (typeof value !== "string" || !ID.test(value) || used.has(value)) {
        errors.push(`${path} 编号无效或重复。`); return;
      }
      used.add(value);
    }
    if (!object(data, ["schemaVersion", "datasetId", "revision", "profile", "evidence", "claims", "history"],
      ["schemaVersion", "datasetId", "profile", "evidence", "claims"], "根数据")) {
      return { ok: false, state: null, errors };
    }
    if (data.schemaVersion !== SCHEMA_VERSION || data.datasetId !== DATASET_ID) errors.push("仅支持杜琳琳本人记录的 schemaVersion: 3 档案；旧合成案例不能导入。" );
    if (data.revision === undefined) data.revision = 1;
    if (!Number.isSafeInteger(data.revision) || data.revision < 1) errors.push("revision 必须是正整数。");
    if (object(data.profile, ["name", "role", "about"], ["name", "role", "about"], "profile")) {
      text(data.profile.name, 80, "profile.name");
      text(data.profile.role, 100, "profile.role");
      text(data.profile.about, 500, "profile.about");
    }
    const evidenceIds = new Set();
    if (array(data.evidence, LIMITS.evidence, "evidence")) {
      data.evidence.forEach((item, i) => {
        const path = `evidence[${i}]`;
        if (!object(item, ["id", "collectedOn", "title", "text"], ["id", "collectedOn", "title", "text"], path)) return;
        uniqueId(item.id, evidenceIds, path);
        if (!validDate(item.collectedOn)) errors.push(`${path}.collectedOn 必须是有效的材料整理/确认日期（YYYY-MM-DD）。`);
        text(item.title, 160, `${path}.title`);
        text(item.text, 4000, `${path}.text`);
      });
    }
    const claimIds = new Set();
    if (array(data.claims, LIMITS.claims, "claims")) {
      if (data.claims.length === 0) errors.push("至少需要一条档案记录。");
      data.claims.forEach((item, i) => {
        const path = `claims[${i}]`;
        if (!object(item, ["id", "label", "text", "status", "evidenceIds", "updatedAt", "correctedAt",
          "correctionReason", "reviewedAt", "reviewer"], ["id", "label", "text", "status", "evidenceIds"], path)) return;
        uniqueId(item.id, claimIds, path);
        text(item.label, 80, `${path}.label`);
        text(item.text, 800, `${path}.text`);
        if (!STATUSES.has(item.status)) errors.push(`${path}.status 必须是 known、pending 或 corrected。`);
        if (array(item.evidenceIds, 20, `${path}.evidenceIds`)) {
          if (new Set(item.evidenceIds).size !== item.evidenceIds.length) errors.push(`${path} 的依据编号重复。`);
          for (const id of item.evidenceIds) {
            if (!evidenceIds.has(id)) errors.push(`${path} 引用了不存在的依据：${String(id)}`);
          }
          if (item.status === "known" && !item.evidenceIds.length) errors.push(`${path} 没有依据，不能标为 known。`);
        }
        if (item.updatedAt === undefined) item.updatedAt = null;
        for (const key of ["correctedAt", "correctionReason", "reviewedAt", "reviewer"]) {
          if (item[key] === undefined) item[key] = null;
        }
        for (const key of ["updatedAt", "correctedAt", "reviewedAt"]) {
          if (item[key] !== null && !validISO(item[key])) errors.push(`${path}.${key} 必须是 UTC ISO 时间或 null。`);
        }
        text(item.correctionReason, 500, `${path}.correctionReason`, true);
        text(item.reviewer, 80, `${path}.reviewer`, true);
        if (item.status === "corrected" && (!item.correctedAt || !item.correctionReason)) {
          errors.push(`${path} 标为 corrected 时必须带纠正时间和理由。`);
        }
        if (item.status !== "corrected" && (item.correctedAt || item.correctionReason)) {
          errors.push(`${path} 未修改，不能带修改标记。`);
        }
        if (item.reviewedAt && (item.status === "pending" || !item.evidenceIds.length)) errors.push(`${path} 待确认或无依据，不能记录来源复核。`);
        if (!!item.reviewedAt !== !!item.reviewer) errors.push(`${path} 的复核时间与复核人必须同时提供。`);
        if (item.correctedAt && item.reviewedAt && item.reviewedAt < item.correctedAt) errors.push(`${path} 的复核时间早于纠正时间。`);
      });
    }
    if (data.history === undefined) data.history = [];
    const historyIds = new Set();
    if (array(data.history, LIMITS.history, "history")) {
      data.history.forEach((item, i) => {
        const path = `history[${i}]`;
        if (!object(item, ["id", "claimId", "action", "before", "after", "reason", "actor", "at"],
          ["id", "claimId", "action", "before", "after", "reason", "actor", "at"], path)) return;
        uniqueId(item.id, historyIds, path);
        if (!claimIds.has(item.claimId)) errors.push(`${path} 引用了不存在的档案记录。`);
        if (!["correct", "review"].includes(item.action)) errors.push(`${path}.action 无效。`);
        text(item.before, 800, `${path}.before`);
        text(item.after, 800, `${path}.after`);
        text(item.reason, 500, `${path}.reason`);
        text(item.actor, 80, `${path}.actor`);
        if (!validISO(item.at)) errors.push(`${path}.at 必须是 UTC ISO 时间。`);
      });
    }
    if (Array.isArray(data.claims) && Array.isArray(data.history)) {
      for (const item of data.claims) {
        if (item && item.reviewedAt && !data.history.some(event => event && event.action === "review" && event.claimId === item.id && event.at === item.reviewedAt && event.actor === item.reviewer && event.after === item.text && event.before === item.text)) {
          errors.push("来源复核标记必须有对应的操作记录。");
        }
      }
    }
    return errors.length ? { ok: false, state: null, errors } : { ok: true, state: clone(data), errors: [] };
  }

  function checkedState(state) {
    const result = validateImport(state);
    if (!result.ok) throw new Error(`档案数据无效：${result.errors[0]}`);
    return result.state;
  }
  function timeFor(options) {
    const at = options && options.now ? options.now : new Date().toISOString();
    if (!validISO(at)) throw new Error("操作时间必须是 UTC ISO 时间。");
    return at;
  }
  function actorFor(options, fallback) {
    const actor = options && options.actor ? options.actor : fallback;
    if (typeof actor !== "string" || !actor.trim() || actor.length > 80) throw new Error("操作人名称无效。");
    return actor.trim();
  }
  function findClaim(state, id) {
    const item = state.claims.find((claim) => claim.id === id);
    if (!item) throw new Error("找不到这条档案记录。");
    return item;
  }
  function appendHistory(state, entry) {
    const used = new Set(state.history.map((item) => item.id));
    const base = entry.id;
    let suffix = 1;
    while (used.has(entry.id)) entry.id = `${base}-${++suffix}`;
    state.history.push(entry);
    state.history = state.history.slice(-LIMITS.history);
  }
  function advanceRevision(state) {
    if (state.revision === Number.MAX_SAFE_INTEGER) throw new Error("版本计数已达上限，请保留导出文件并另建演示档案。");
    state.revision += 1;
  }

  function correctClaim(state, id, correctedText, reason, options) {
    if (typeof correctedText !== "string" || !correctedText.trim() || correctedText.length > 800) {
      throw new Error("请填写 1–800 字符的纠正内容。");
    }
    if (typeof reason !== "string" || !reason.trim() || reason.length > 500) {
      throw new Error("请填写 1–500 字符的纠正理由。");
    }
    const next = checkedState(state);
    const item = findClaim(next, id);
    const text = correctedText.trim();
    if (text === item.text.trim()) throw new Error("内容没有变化，请说明实际要纠正的内容。");
    const at = timeFor(options);
    if (item.updatedAt && at < item.updatedAt) throw new Error("纠正时间不能早于已有记录。");
    const actor = actorFor(options, "本人");
    const before = item.text;
    item.text = text;
    item.status = "corrected";
    item.updatedAt = at;
    item.correctedAt = at;
    item.correctionReason = reason.trim();
    item.reviewedAt = null;
    item.reviewer = null;
    advanceRevision(next);
    appendHistory(next, {
      id: `H${next.revision}-C`, claimId: id, action: "correct", before, after: text,
      reason: reason.trim(), actor, at,
    });
    return next;
  }

  function reviewClaim(state, id, options) {
    const next = checkedState(state);
    const item = findClaim(next, id);
    if (item.status === "pending" || !item.evidenceIds.length) throw new Error("待确认或没有依据的记录不能完成来源复核；复核不会把它自动变成已知。");
    if (item.reviewedAt) return next;
    const at = timeFor(options);
    if (item.updatedAt && at < item.updatedAt) throw new Error("复核时间不能早于已有记录。");
    const actor = actorFor(options, "本人核对");
    item.reviewedAt = at;
    item.reviewer = actor;
    item.updatedAt = at;
    advanceRevision(next);
    appendHistory(next, {
      id: `H${next.revision}-R`, claimId: id, action: "review", before: item.text, after: item.text,
      reason: "已核对摘要与所列原始记录；无需为演示先制造错误。本操作不代表公开放行、能力认证或外部事实验证。", actor, at,
    });
    return next;
  }

  function querySnapshot(state, topic) {
    const data = checkedState(state);
    const known = data.claims.filter((claim) => claim.status !== "pending");
    const pending = data.claims.filter((claim) => claim.status === "pending");
    if (topic === "learning" || topic === "work") {
      const label = topic === "learning" ? "学习记录" : "工作记录";
      const record = known.find(claim => claim.label === label);
      return {
        kind: "rule", text: record ? `我是${data.profile.name}。${record.text} 这只描述我已提供的记录。` : `我目前没有提供可用的${label}，请先查看原文或与我确认。`,
        evidenceIds: record ? record.evidenceIds.slice() : [],
      };
    }
    if (topic === "limits") {
      return {
        kind: "rule", text: `我目前只展示一条学习记录和一条工作记录，另有 ${pending.length} 条待确认。记录没有证明的能力、成果和计划不作推断；页面复核不代表公开放行或能力认证。`,
        evidenceIds: [],
      };
    }
    throw new Error("仅支持 learning、work、limits 三个本地演示问题。");
  }

  return Object.freeze({ SCHEMA_VERSION, DATASET_ID, createInitialState, validateImport, correctClaim, reviewClaim, querySnapshot });
});
