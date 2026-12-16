/* 师研画像 TRP · 纯规则模块 rules.js（v0.3 全景版）
 * 权威依据：教师科研画像-SDD规格.md v0.3（R1–R6、R8、R10）。
 * 管委会决议：无评分、无层级、无评价、无建议；只做台账事实的直接计数与求和。
 * 缺失字段显示「未登记」，不推断补全；「无数据」(null) 与 0 严格区分。
 * 不接触 DOM；浏览器挂全局 TRPRules，Node 走 module.exports。
 */
var TRPRules = (function () {
  'use strict';

  /* ---- 常量 ---- */
  var TYPE_ORDER = ['paper', 'project', 'award', 'patent', 'service'];
  var TYPE_LABELS = { paper: '论文', project: '项目', award: '获奖', patent: '专利', service: '学术服务' };
  var LEVEL_ORDER = ['national', 'provincial', 'municipal', 'school'];
  var LEVEL_LABELS = { national: '国家级', provincial: '省部级', municipal: '市厅级', school: '校级' };
  var UNREGISTERED = '未登记';
  var LIMITS = { teachers: 100, records: 2000, bytes: 1048576 };

  /* R3 禁用词清单：评分性/评价性用语，界面与输出零命中 */
  var FORBIDDEN_WORDS = ['评分', '得分', '综合分', '满分', '分数', '领军', '骨干', '成长型', '待激活', '领先', '落后', '优秀', '薄弱', '不足', '建议', '推荐', '层级', '排名'];

  /* 显示文案常量集中于此，供禁用词扫描（R3） */
  var LABELS = {
    overview: '事实概览',
    registered: '登记成果', verified: '已认定', unverified: '未认定',
    coverage: '覆盖类型', citationsLabel: '论文被引合计', noCitationData: '暂无登记数据',
    typeDist: '类型分布', yearDist: '年度轨迹', levelDist: '级别分布',
    detailTitle: '成果明细（全量）',
    colName: '成果名称', colType: '类型', colLevel: '级别', colYear: '年份', colVerified: '认定状态', colCitations: '被引',
    legendRegistered: '登记', legendVerified: '已认定',
    unregistered: UNREGISTERED, dash: '—', unnamed: '未命名成果',
    emptyRecord: '暂无科研记录',
    completenessOk: '台账字段登记完整。',
    selectTeacherFirst: '请先选择教师',
    selectPlaceholder: '请选择教师',
    seniority: '教龄',
    importSuccessPrefix: '导入成功：',
    importUnitTeachers: '名教师、',
    importUnitRecords: '条记录',
    caseError: '异常：',
    unitXiang: '项', unitCi: '次', unitNian: '年'
  };

  /* ---- 工具 ---- */
  function isNonEmptyString(v) { return typeof v === 'string' && v.trim().length > 0; }
  function validLevel(r) { return LEVEL_ORDER.indexOf(r.level) >= 0 ? r.level : null; }
  function validYear(r) { return Number.isInteger(r.year) ? r.year : null; }
  function validCitations(r) {
    return (r.type === 'paper' && Number.isInteger(r.citations) && r.citations >= 0) ? r.citations : null;
  }
  function deepEqual(a, b) {
    if (a === b) { return true; }
    if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) { return false; }
    var ka = Object.keys(a), kb = Object.keys(b);
    if (ka.length !== kb.length) { return false; }
    for (var i = 0; i < ka.length; i++) {
      if (!Object.prototype.hasOwnProperty.call(b, ka[i]) || !deepEqual(a[ka[i]], b[ka[i]])) { return false; }
    }
    return true;
  }

  /* ---- R1：清洗。重复 id 全局只计第一条；teacherId 不存在或 type 非法剔除 ---- */
  function cleanRecords(teacherId, records) {
    var seen = Object.create(null), out = [];
    for (var i = 0; i < records.length; i++) {
      var r = records[i];
      if (!r || !isNonEmptyString(r.id)) { continue; }
      if (seen[r.id]) { continue; }
      seen[r.id] = true;
      if (r.teacherId !== teacherId) { continue; }
      if (TYPE_ORDER.indexOf(r.type) < 0) { continue; }
      out.push(r);
    }
    return out;
  }

  /* ---- 5.2 中性摘要：固定模板＋计数填充（R8） ---- */
  function buildSummary(N, K, U, coveredLabels, yearSpan, Cit) {
    if (N === 0) { return LABELS.emptyRecord + '。'; }
    var yearText;
    if (!yearSpan) {
      yearText = '年份均未登记';
    } else {
      var span = yearSpan.min === yearSpan.max ? String(yearSpan.min) : yearSpan.min + '–' + yearSpan.max;
      yearText = '年份跨度 ' + span;
      if (yearSpan.missing > 0) { yearText += '（另有 ' + yearSpan.missing + ' 条年份未登记）'; }
    }
    var citText = Cit === null ? LABELS.noCitationData : ' ' + Cit + ' ' + LABELS.unitCi;
    return '台账登记成果 ' + N + ' 项：已认定 ' + K + ' 项，未认定 ' + U + ' 项；' +
      '覆盖 ' + coveredLabels.length + '/5 类（' + coveredLabels.join('、') + '）；' +
      yearText + '；论文被引合计' + citText + '。';
  }

  /* ---- 5.3 数据完整性提示：只描述数据不描述人（R5/R8） ---- */
  function buildCompletenessNote(completeness) {
    if (completeness.length === 0) { return LABELS.completenessOk; }
    var list = completeness.map(function (e) { return e.id + '：' + e.fields.join('、'); }).join('；');
    return '数据完整性提示：' + completeness.length + ' 条记录存在未登记或非法字段（' + list + '）。画像按台账原样展示，不做推断补全。';
  }

  /* ---- 4.2 / 5.1：事实统计全景（R1、R2、R5、R10） ---- */
  function computePanorama(teacher, records) {
    var cleaned = cleanRecords(teacher.id, records);
    var N = cleaned.length;
    var K = cleaned.filter(function (r) { return r.verified === true; }).length;
    var U = N - K;

    var typeCounts = {};
    TYPE_ORDER.forEach(function (t) {
      var reg = cleaned.filter(function (r) { return r.type === t; });
      typeCounts[t] = {
        registered: reg.length,
        verified: reg.filter(function (r) { return r.verified === true; }).length
      };
    });

    var yearMap = Object.create(null), missingYears = 0;
    cleaned.forEach(function (r) {
      var y = validYear(r);
      if (y === null) { missingYears += 1; } else { yearMap[y] = (yearMap[y] || 0) + 1; }
    });
    var years = Object.keys(yearMap).map(Number).sort(function (a, b) { return a - b; });
    var yearCounts = years.map(function (y) { return { year: y, count: yearMap[y] }; });
    if (missingYears > 0) { yearCounts.push({ year: null, count: missingYears }); }
    var yearSpan = years.length > 0 ? { min: years[0], max: years[years.length - 1], missing: missingYears } : null;

    var levelCounts = { national: 0, provincial: 0, municipal: 0, school: 0, unregistered: 0 };
    cleaned.forEach(function (r) {
      var lv = validLevel(r);
      if (lv === null) { levelCounts.unregistered += 1; } else { levelCounts[lv] += 1; }
    });

    var coveredTypes = TYPE_ORDER.filter(function (t) { return typeCounts[t].registered > 0; });
    var coveredLabels = coveredTypes.map(function (t) { return TYPE_LABELS[t]; });

    var Cit = null;
    cleaned.forEach(function (r) {
      var c = validCitations(r);
      if (c !== null) { Cit = (Cit === null ? 0 : Cit) + c; }
    });

    var completeness = [];
    cleaned.forEach(function (r) {
      var fields = [];
      if (validLevel(r) === null) { fields.push('级别'); }
      if (validYear(r) === null) { fields.push('年份'); }
      if (typeof r.verified !== 'boolean') { fields.push('认定状态'); }
      if (r.type === 'paper' && validCitations(r) === null) { fields.push('被引'); }
      if (fields.length > 0) { completeness.push({ id: r.id, fields: fields }); }
    });

    var detail = cleaned.map(function (r) {
      var lv = validLevel(r), y = validYear(r), c = validCitations(r);
      return {
        id: r.id,
        name: isNonEmptyString(r.name) ? r.name : LABELS.unnamed,
        type: r.type,
        typeLabel: TYPE_LABELS[r.type],
        level: lv === null ? UNREGISTERED : LEVEL_LABELS[lv],
        year: y === null ? UNREGISTERED : y,
        verified: r.verified === true ? LABELS.verified : LABELS.unverified,
        citations: c === null ? LABELS.dash : c
      };
    });

    return {
      teacherId: teacher.id,
      name: teacher.name,
      dept: isNonEmptyString(teacher.dept) ? teacher.dept : '未填写',
      title: isNonEmptyString(teacher.title) ? teacher.title : '未填写',
      years: Number.isFinite(teacher.years) ? teacher.years : null,
      recordCount: N,
      verifiedCount: K,
      unverifiedCount: U,
      typeCounts: typeCounts,
      yearCounts: yearCounts,
      levelCounts: levelCounts,
      coveredTypes: coveredTypes,
      coveredCount: coveredTypes.length,
      yearSpan: yearSpan,
      citations: Cit,
      completeness: completeness,
      records: detail,
      summary: buildSummary(N, K, U, coveredLabels, yearSpan, Cit),
      completenessNote: buildCompletenessNote(completeness),
      hint: N === 0 ? LABELS.emptyRecord : null
    };
  }

  /* ---- R3：禁用词扫描与评分字段检查 ---- */
  function scanForbidden(texts) {
    var hits = [];
    texts.forEach(function (text, ti) {
      FORBIDDEN_WORDS.forEach(function (w) {
        if (String(text).indexOf(w) >= 0) { hits.push({ word: w, textIndex: ti }); }
      });
    });
    return hits;
  }
  function hasScoreFields(p) {
    return ['score', 'total', 'tier', 'recommendation', 'dims'].some(function (k) {
      return Object.prototype.hasOwnProperty.call(p, k);
    });
  }

  /* ---- R6：导入校验（沿用 v0.2 已确认口径）。失败保持原数据引用 ---- */
  function utf8Bytes(text) {
    if (typeof TextEncoder !== 'undefined') { return new TextEncoder().encode(text).length; }
    return text.length;
  }
  function fail(error) { return { ok: false, error: error }; }
  function validateImport(text) {
    if (!isNonEmptyString(text)) { return fail('导入失败：导入内容为空'); }
    if (utf8Bytes(text) > LIMITS.bytes) { return fail('导入失败：JSON 超过 1MB 上限'); }
    var obj;
    try { obj = JSON.parse(text); } catch (e) { return fail('导入失败：JSON 无法解析'); }
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) { return fail('导入失败：顶层必须是对象'); }
    if (!Array.isArray(obj.teachers)) { return fail('导入失败：缺少 teachers 数组'); }
    if (!Array.isArray(obj.records)) { return fail('导入失败：缺少 records 数组'); }
    if (obj.teachers.length > LIMITS.teachers) { return fail('导入失败：教师数超过上限 100'); }
    if (obj.records.length > LIMITS.records) { return fail('导入失败：记录数超过上限 2000'); }
    var ids = Object.create(null), i, t, r;
    for (i = 0; i < obj.teachers.length; i++) {
      t = obj.teachers[i];
      if (!t || !isNonEmptyString(t.id) || !isNonEmptyString(t.name)) {
        return fail('导入失败：第 ' + (i + 1) + ' 条教师缺少必填字段 id/name');
      }
      if (ids[t.id]) { return fail('导入失败：教师 id 重复（' + t.id + '）'); }
      ids[t.id] = true;
    }
    for (i = 0; i < obj.records.length; i++) {
      r = obj.records[i];
      if (!r || !isNonEmptyString(r.id) || !isNonEmptyString(r.teacherId) || !isNonEmptyString(r.type)) {
        return fail('导入失败：第 ' + (i + 1) + ' 条记录缺少必填字段 id/teacherId/type');
      }
    }
    return { ok: true, data: { teachers: obj.teachers, records: obj.records } };
  }
  function applyImport(currentData, text) {
    var v = validateImport(text);
    if (!v.ok) { return { ok: false, error: v.error, data: currentData }; }
    return { ok: true, data: v.data };
  }

  return {
    TYPE_ORDER: TYPE_ORDER, TYPE_LABELS: TYPE_LABELS,
    LEVEL_ORDER: LEVEL_ORDER, LEVEL_LABELS: LEVEL_LABELS,
    UNREGISTERED: UNREGISTERED, LIMITS: LIMITS,
    FORBIDDEN_WORDS: FORBIDDEN_WORDS, LABELS: LABELS,
    cleanRecords: cleanRecords, computePanorama: computePanorama,
    scanForbidden: scanForbidden, hasScoreFields: hasScoreFields,
    validateImport: validateImport, applyImport: applyImport, deepEqual: deepEqual
  };
})();
if (typeof module !== 'undefined' && module.exports) { module.exports = TRPRules; }
