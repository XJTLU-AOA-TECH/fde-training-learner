/* 科研画像 TRP · 预置样例数据（全部虚构）
 * 与规格 4.3 节逐条一致：4 名教师、12 条成果记录。
 * 用 JS 包装而非 fetch JSON，保证 file:// 双击打开可用。
 */
var TRP_SAMPLE = {
  teachers: [
    { id: 'T001', name: '林晓芸', dept: '中文系', title: '讲师', years: 6 },
    { id: 'T002', name: '陈国栋', dept: '数学系', title: '教授', years: 21 },
    { id: 'T003', name: '赵敏', dept: '计算机系', title: '副教授', years: 11 },
    { id: 'T004', name: '李慕白', dept: '外语系', title: '助教', years: 1 }
  ],
  records: [
    { id: 'r01', teacherId: 'T001', name: '《方言接触与语言演变》', type: 'paper', level: 'national', year: 2026, verified: true, citations: 18 },
    { id: 'r02', teacherId: 'T001', name: '《叙事学视野下的现代小说》', type: 'paper', level: 'provincial', year: 2026, verified: true, citations: 7 },
    { id: 'r03', teacherId: 'T001', name: '新文科写作课程群建设（省级教改课题）', type: 'project', level: 'provincial', year: 2026, verified: true, citations: null },
    { id: 'r04', teacherId: 'T001', name: '校级教学成果奖二等奖', type: 'award', level: 'school', year: 2025, verified: true, citations: null },
    { id: 'r05', teacherId: 'T001', name: '教具（汉字演示）外观设计专利', type: 'patent', level: 'municipal', year: 2026, verified: false, citations: null },
    { id: 'r06', teacherId: 'T001', name: '省语言学会理事', type: 'service', level: 'provincial', year: 2025, verified: true, citations: null },
    { id: 'r07', teacherId: 'T003', name: '《图神经网络的可解释性》', type: 'paper', level: 'national', year: 2026, verified: true, citations: 55 },
    { id: 'r08', teacherId: 'T003', name: '国家自然科学基金面上项目', type: 'project', level: 'national', year: 2026, verified: true, citations: null },
    { id: 'r09', teacherId: 'T003', name: '省科学技术进步奖二等奖', type: 'award', level: 'provincial', year: 2026, verified: true, citations: null },
    { id: 'r10', teacherId: 'T003', name: '发明专利「一种模型压缩方法」', type: 'patent', level: 'national', year: 2026, verified: true, citations: null },
    { id: 'r11', teacherId: 'T003', name: '全国学术会议程序委员', type: 'service', level: 'national', year: 2026, verified: true, citations: null },
    { id: 'r12', teacherId: 'T004', name: '《二语习得中的语境效应》', type: 'paper' }
  ]
};
if (typeof module !== 'undefined' && module.exports) { module.exports = TRP_SAMPLE; }
