/* 师研画像 TRP · 自动用例 A–K（v0.4 全景版，预期先于实现写定，见规格第 9 节）
 * 每条 run(R, sample) 返回 { expected, actual, pass, note }。
 * 浏览器页内按钮与 Node run-checks.js 共用本文件。
 */
var TRPCases = (function () {
  'use strict';

  var T001_SUMMARY = '台账登记成果 6 项：已认定 5 项，未认定 1 项；覆盖 5/5 类（论文、项目、获奖、专利、学术服务）；年份跨度 2025–2026；论文被引合计 25 次。';
  var T003_SUMMARY = '台账登记成果 5 项：已认定 5 项，未认定 0 项；覆盖 5/5 类（论文、项目、获奖、专利、学术服务）；年份跨度 2026；论文被引合计 55 次。';
  var T004_SUMMARY = '台账登记成果 1 项：已认定 0 项，未认定 1 项；覆盖 1/5 类（论文）；年份均未登记；论文被引合计暂无登记数据。';
  var OK_NOTE = '台账字段登记完整。';
  var F_NOTE = '数据完整性提示：1 条记录存在未登记或非法字段（r12：级别、年份、认定状态、被引）。画像按台账原样展示，不做推断补全。';
  var H_NOTE = '数据完整性提示：1 条记录存在未登记或非法字段（r01：被引）。画像按台账原样展示，不做推断补全。';

  function teacherById(sample, id) {
    for (var i = 0; i < sample.teachers.length; i++) {
      if (sample.teachers[i].id === id) { return sample.teachers[i]; }
    }
    return null;
  }
  function snapshot(R, p) {
    var types = {};
    R.TYPE_ORDER.forEach(function (t) { types[t] = [p.typeCounts[t].registered, p.typeCounts[t].verified]; });
    var years = {};
    p.yearCounts.forEach(function (yc) { years[yc.year === null ? '未登记' : String(yc.year)] = yc.count; });
    return {
      n: p.recordCount, k: p.verifiedCount, u: p.unverifiedCount,
      types: types, years: years, levels: p.levelCounts,
      coverage: p.coveredCount + '/5', citations: p.citations,
      detailRows: p.records.length, summary: p.summary, hint: p.hint, note: p.completenessNote
    };
  }

  var A_EXPECTED = {
    n: 6, k: 5, u: 1,
    types: { paper: [2, 2], project: [1, 1], award: [1, 1], patent: [1, 0], service: [1, 1] },
    years: { 2025: 2, 2026: 4 },
    levels: { national: 1, provincial: 3, municipal: 1, school: 1, unregistered: 0 },
    coverage: '5/5', citations: 25, detailRows: 6,
    summary: T001_SUMMARY, hint: null, note: OK_NOTE
  };

  return [
    {
      id: 'A', title: '正常 · T001 全景统计与确定性', clause: 'R4/R8/R10',
      run: function (R, sample) {
        var t = teacherById(sample, 'T001');
        var p1 = R.computePanorama(t, sample.records);
        var p2 = R.computePanorama(t, sample.records);
        var actual = snapshot(R, p1);
        return {
          expected: A_EXPECTED, actual: actual,
          pass: R.deepEqual(actual, A_EXPECTED) && R.deepEqual(p1, p2),
          note: '两次计算深度相等（R4）；明细 6 行与概览可对账（R10）'
        };
      }
    },
    {
      id: 'B', title: '边界 · T002 无记录空态', clause: 'R2',
      run: function (R, sample) {
        var p = R.computePanorama(teacherById(sample, 'T002'), sample.records);
        var expected = {
          n: 0, k: 0, u: 0,
          types: { paper: [0, 0], project: [0, 0], award: [0, 0], patent: [0, 0], service: [0, 0] },
          years: {}, levels: { national: 0, provincial: 0, municipal: 0, school: 0, unregistered: 0 },
          coverage: '0/5', citations: null, detailRows: 0,
          summary: '暂无科研记录。', hint: '暂无科研记录', note: OK_NOTE
        };
        var actual = snapshot(R, p);
        return { expected: expected, actual: actual, pass: R.deepEqual(actual, expected), note: '空态不报错；被引为 null（暂无登记数据）而非 0' };
      }
    },
    {
      id: 'C', title: '边界 · T003 高产出只有事实计数', clause: 'R3/R10',
      run: function (R, sample) {
        var p = R.computePanorama(teacherById(sample, 'T003'), sample.records);
        var expected = {
          n: 5, k: 5, u: 0,
          types: { paper: [1, 1], project: [1, 1], award: [1, 1], patent: [1, 1], service: [1, 1] },
          years: { 2026: 5 },
          levels: { national: 4, provincial: 1, municipal: 0, school: 0, unregistered: 0 },
          coverage: '5/5', citations: 55, detailRows: 5,
          summary: T003_SUMMARY, hint: null, note: OK_NOTE, scoreFieldsAbsent: true
        };
        var actual = snapshot(R, p);
        actual.scoreFieldsAbsent = !R.hasScoreFields(p);
        return { expected: expected, actual: actual, pass: R.deepEqual(actual, expected), note: '高产出教师只有事实计数，无 score/total/tier/recommendation 字段' };
      }
    },
    {
      id: 'D', title: '异常 · 重复/非法记录剔除', clause: 'R1',
      run: function (R, sample) {
        var dup = JSON.parse(JSON.stringify(sample.records[0]));
        var extras = [
          dup,
          { id: 'r90', teacherId: 'T001', name: '科普文章一篇', type: '科普文章', level: 'national', year: 2026, verified: true },
          { id: 'r91', teacherId: 'T999', name: '无主论文', type: 'paper', level: 'national', year: 2026, verified: true, citations: 99 }
        ];
        var p = R.computePanorama(teacherById(sample, 'T001'), sample.records.concat(extras));
        var actual = snapshot(R, p);
        return { expected: A_EXPECTED, actual: actual, pass: R.deepEqual(actual, A_EXPECTED), note: '重复 r01、type 非法、teacherId 不存在均被剔除，明细仍 6 行' };
      }
    },
    {
      id: 'E', title: '异常 · 非法导入保持原数据', clause: 'R6',
      run: function (R, sample) {
        var r1 = R.applyImport(sample, '{bad json');
        var r2 = R.applyImport(sample, '{"teachers":[]}');
        var expected = { error1: '导入失败：JSON 无法解析', error2: '导入失败：缺少 records 数组', dataKept: true };
        var actual = { error1: r1.error, error2: r2.error, dataKept: r1.data === sample && r2.data === sample };
        return { expected: expected, actual: actual, pass: R.deepEqual(actual, expected), note: '失败时返回原数据引用，界面画像不变' };
      }
    },
    {
      id: 'F', title: '边界 · T004 未登记不推断', clause: 'R5/R8',
      run: function (R, sample) {
        var p = R.computePanorama(teacherById(sample, 'T004'), sample.records);
        var expected = {
          n: 1, k: 0, u: 1,
          types: { paper: [1, 0], project: [0, 0], award: [0, 0], patent: [0, 0], service: [0, 0] },
          years: { '未登记': 1 },
          levels: { national: 0, provincial: 0, municipal: 0, school: 0, unregistered: 1 },
          coverage: '1/5', citations: null, detailRows: 1,
          summary: T004_SUMMARY, hint: null, note: F_NOTE
        };
        var actual = snapshot(R, p);
        return { expected: expected, actual: actual, pass: R.deepEqual(actual, expected), note: '级别/年份进「未登记」桶，不默认校级/当年；被引 null 与 0 区分；完整性提示逐字一致' };
      }
    },
    {
      id: 'G', title: '异常 · 超过教师数上限', clause: 'R6',
      run: function (R, sample) {
        var teachers = [];
        for (var i = 0; i <= 100; i++) { teachers.push({ id: 'T' + (1000 + i), name: '教师' + i }); }
        var r = R.applyImport(sample, JSON.stringify({ teachers: teachers, records: [] }));
        var expected = { error: '导入失败：教师数超过上限 100', dataKept: true };
        var actual = { error: r.error, dataKept: r.data === sample };
        return { expected: expected, actual: actual, pass: R.deepEqual(actual, expected), note: '101 名教师触发规模上限，原数据引用不变' };
      }
    },
    {
      id: 'H', title: '边界 · 非法被引忽略且如实提示', clause: 'R5',
      run: function (R, sample) {
        var records = sample.records.map(function (r) {
          if (r.id !== 'r01') { return r; }
          var copy = JSON.parse(JSON.stringify(r));
          copy.citations = -5;
          return copy;
        });
        var p = R.computePanorama(teacherById(sample, 'T001'), records);
        var H_SUMMARY = '台账登记成果 6 项：已认定 5 项，未认定 1 项；覆盖 5/5 类（论文、项目、获奖、专利、学术服务）；年份跨度 2025–2026；论文被引合计 7 次。';
        var expected = Object.assign({}, A_EXPECTED, { citations: 7, summary: H_SUMMARY, note: H_NOTE, r01Citations: '—' });
        var actual = snapshot(R, p);
        var r01 = p.records.filter(function (r) { return r.id === 'r01'; })[0];
        actual.r01Citations = r01 ? r01.citations : null;
        return { expected: expected, actual: actual, pass: R.deepEqual(actual, expected), note: '−5 非法忽略：合计只计 r02 的 7 次；明细显示「—」；完整性提示含 r01 被引' };
      }
    },
    {
      id: 'I', title: '中立 · 禁用词零命中扫描', clause: 'R3',
      run: function (R, sample) {
        var panoramas = sample.teachers.map(function (t) { return R.computePanorama(t, sample.records); });
        var texts = panoramas.map(function (p) { return JSON.stringify(p); });
        texts.push(JSON.stringify(R.LABELS));
        var hits = R.scanForbidden(texts);
        var scoreAbsent = panoramas.every(function (p) { return !R.hasScoreFields(p); });
        var expected = { hits: [], scoreFieldsAbsent: true };
        var actual = { hits: hits, scoreFieldsAbsent: scoreAbsent };
        return { expected: expected, actual: actual, pass: R.deepEqual(actual, expected), note: '扫描四位教师输出＋文案常量；index.html 静态扫描由 run-checks.js 另行执行并记录' };
      }
    },
    {
      id: 'J', title: '异常 · R6 全分支矩阵与优先级', clause: 'R6',
      run: function (R, sample) {
        var teachers101 = []; for (var i = 0; i < 101; i++) { teachers101.push({ id: 'X' + i, name: 'n' + i }); }
        var records2001 = []; for (var j = 0; j < 2001; j++) { records2001.push({ id: 'x' + j, teacherId: 'X0', type: 'paper' }); }
        var inputs = [
          ['空内容', ''],
          ['超过1MB', new Array(1048578).join('a')],
          ['解析失败', '{bad json'],
          ['顶层非对象', '[]'],
          ['缺teachers', '{"records":[]}'],
          ['缺records', '{"teachers":[]}'],
          ['教师超限', JSON.stringify({ teachers: teachers101, records: [] })],
          ['记录超限', JSON.stringify({ teachers: [{ id: 'X0', name: 'n' }], records: records2001 })],
          ['教师缺必填', '{"teachers":[{"id":"T1"}],"records":[]}'],
          ['教师id重复', '{"teachers":[{"id":"T1","name":"a"},{"id":"T1","name":"b"}],"records":[]}'],
          ['记录缺必填', '{"teachers":[{"id":"T1","name":"a"}],"records":[{"id":"r1","teacherId":"T1"}]}']
        ];
        var expected = {
          '空内容': '导入失败：导入内容为空',
          '超过1MB': '导入失败：JSON 超过 1MB 上限',
          '解析失败': '导入失败：JSON 无法解析',
          '顶层非对象': '导入失败：顶层必须是对象',
          '缺teachers': '导入失败：缺少 teachers 数组',
          '缺records': '导入失败：缺少 records 数组',
          '教师超限': '导入失败：教师数超过上限 100',
          '记录超限': '导入失败：记录数超过上限 2000',
          '教师缺必填': '导入失败：第 1 条教师缺少必填字段 id/name',
          '教师id重复': '导入失败：教师 id 重复（T1）',
          '记录缺必填': '导入失败：第 1 条记录缺少必填字段 id/teacherId/type',
          allDataKept: true
        };
        var actual = {}; var kept = true;
        inputs.forEach(function (pair) {
          var r = R.applyImport(sample, pair[1]);
          actual[pair[0]] = r.error;
          if (r.data !== sample) { kept = false; }
        });
        actual.allDataKept = kept;
        return { expected: expected, actual: actual, pass: R.deepEqual(actual, expected), note: '11 分支逐字一致；优先级：空内容→体积→解析→结构→规模→必填→重复；每次失败原数据引用不变' };
      }
    },
    {
      id: 'K', title: '边界 · 特殊 id（原型链键名）回归', clause: 'R1/R6',
      run: function (R, sample) {
        var mk = function (id) { return { id: id, teacherId: 'T001', type: 'paper', level: 'national', year: 2026, verified: true, citations: 1 }; };
        var p1 = R.computePanorama(sample.teachers[0], [mk('toString')]);
        var p2 = R.computePanorama(sample.teachers[0], [mk('__proto__')]);
        var imp = R.applyImport(sample, '{"teachers":[{"id":"constructor","name":"a"}],"records":[]}');
        var expected = { toStringCount: 1, protoCount: 1, constructorImportOk: true };
        var actual = { toStringCount: p1.recordCount, protoCount: p2.recordCount, constructorImportOk: imp.ok === true };
        return { expected: expected, actual: actual, pass: R.deepEqual(actual, expected), note: 'id 映射为 null 原型对象，toString/__proto__/constructor 不误判（一致性检查缺陷 1/2 的固化回归）' };
      }
    }
  ];
})();
if (typeof module !== 'undefined' && module.exports) { module.exports = TRPCases; }
