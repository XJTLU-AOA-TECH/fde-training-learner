"""从获准的空表生成全虚构课堂样例；运行需要 openpyxl。
   数据规模：约 27 位居民、40+ 次测量；刻意保留缺漏与不一致，用于演示核对价值。
   锚点用例（A–H）保持不变：S001 70/80、S002 75/76、S006 70/80/70、S010 007/008/009。
   多指标：两张表共有的指标（心率、收缩压、舒张压、SEVR、中心动脉压、中心脉压、增强指数、反射波、PWV）都会带上数值。
"""
from pathlib import Path
from openpyxl import load_workbook
import hashlib, json, base64, datetime

ROOT = Path(__file__).resolve().parent
EXTRA = ['居民代号', '就诊号', '设备域', '采集号', '转抄自采集号', '记录性质', '测量条件', '来源备注']
T = ['handwritten-record-input-template.xlsx', 'final-research-table-reference-headers.xlsx']

# A 侧：手抄（p, v, mid, ref, hr, note, cond)
A = [
    ('S001', 'V1', '', 'M01', 70, '转抄自打印条 LAB1/M01'),
    ('S002', 'V1', '', 'M01', 75, '手抄和设备读数有差异'),
    ('S003', 'V1', '', '', 70, '未注明抄自哪次；无可见凭据'),
    ('S004', 'V1', 'M01', '', None, '当时未填数值'),
    ('S005', 'V1', 'M01', '', 76, '病历夹独立记录'),
    ('S006', 'V1', '', 'M01', 70, '转抄同次采集'),
    ('S001', 'V2', 'M01', '', 78, '同日第二次就诊'),
    ('S010', 'V1', '007', '', 76, '文本采集号含前导零'),
    ('S010', 'V1', '008', '', 72, '仅登记侧记录'),
    ('S011', 'V1', '', 'M01', 88, '转抄自 M01，但数值与设备不符'),
    ('S012', 'V1', '', 'M01', 76, ''),
    ('S013', 'V1', '', '', 74, '编号写全了；设备侧写成 S13'),
    ('S014', 'V1', 'M01', '', None, '漏抄数值'),
    ('S015', 'V1', '', 'M01', 85, ''),
    ('S016', 'V1', '', 'M01', 72, ''),
    ('S017', 'V1', '', 'M01', 70, '转抄；测量条件漏填', ''),
    ('S018', 'V1', '', 'M01', 78, ''),
    ('S018', 'V2', '', 'M01', 80, '两周后复查'),
    ('S019', 'V1', '', 'M03', 74, '转抄 M03；设备侧没有 M03'),
    ('S020', 'V1', '', 'M01', 71, ''),
    ('S021', 'V1', '', 'M01', 66, ''),
    ('S022', 'V1', '', 'M01', 90, '数值明显偏高，疑似抄错行'),
    ('S023', 'V1', '', 'M01', 73, ''),
    ('S024', 'V1', '', 'M01', 69, ''),
    ('S025', 'V1', '', 'M01', 75, ''),
    ('S026', 'V1', '', 'M01', 77, ''),
    ('S005', 'V2', '', 'M01', 74, '第二次来访'),
]

# B 侧：设备/科研结构（p, v, mid, hr）
B = [
    ('S001', 'V1', 'M01', 70), ('S001', 'V1', 'M02', 80),
    ('S002', 'V1', 'M01', 76), ('S002', 'V1', 'M02', 84),
    ('S003', 'V1', 'M01', 70), ('S003', 'V1', 'M02', 80),
    ('S004', 'V1', 'M01', 67), ('S004', 'V1', 'M02', None),
    ('S006', 'V1', 'M01', 70), ('S006', 'V1', 'M02', 80), ('S006', 'V1', 'M03', 70),
    ('S007', 'V1', 'M01', 73), ('S007', 'V1', 'M01', 71),
    ('S008', 'V1', 'M01', 72), ('S008', 'V1', 'M02', 81), ('S008', 'V1', 'AVG', 76.5),
    ('S010', 'V1', '007', 76), ('S010', 'V1', '009', 80),
    ('S011', 'V1', 'M01', 70),
    ('S012', 'V1', 'M01', 76), ('S012', 'V1', 'M02', 82),
    ('S13', 'V1', 'm01', 74), ('S13', 'V1', 'm02', 80),
    ('S014', 'V1', 'M01', 68),
    ('S015', 'V1', 'M01', 80),
    ('S016', 'V1', 'M01', 72), ('S016', 'V1', 'M02', 76),
    ('S017', 'V1', 'M01', 70),
    ('S018', 'V1', 'M01', 78), ('S018', 'V1', 'M02', 79),
    ('S018', 'V2', 'M01', 80),
    ('S019', 'V1', 'M01', 74), ('S019', 'V1', 'M02', 75),
    ('S020', 'V1', 'M01', 71),
    ('S021', 'V1', 'M01', 66), ('S021', 'V1', 'M02', None),
    ('S022', 'V1', 'M01', '未测'),
    ('S023', 'V1', 'M01', 73),
    ('S024', 'V1', 'M01', 69), ('S024', 'V1', 'M02', 70),
    ('S025', 'V1', 'M01', 75), ('S025', 'V1', 'M01', 75),
    ('S026', 'V1', 'M01', 77), ('S026', 'V1', 'AVG', 76),
]

def date_of(p, v):
    n = int(''.join(ch for ch in p if ch.isdigit()) or 1)
    base = datetime.date(2026, 10, 15) + datetime.timedelta(days=(n % 6) * 7)
    if v == 'V2': base += datetime.timedelta(days=14)
    if v == 'V3': base += datetime.timedelta(days=28)
    return base.isoformat()

def norm(s):
    return str(s).replace(' ', '').replace('\n', '').replace('\r', '') if s is not None else ''

def put(vals, cols, value, *cands):
    for cand in cands:
        for k in cols:
            if k is not None and norm(k) == norm(cand):
                vals[k] = value
                return

def make(side, variant=''):
    idx = 0 if side == 'A' else 1
    wb = load_workbook(ROOT / 'templates' / T[idx])
    ws = wb.worksheets[0]; ws.title = '登记样例' if idx == 0 else '科研结构模拟设备'
    h = 2 if idx == 0 else 1
    cols = [c.value for c in ws[h]]
    while cols and cols[-1] is None: cols.pop()
    if ws.max_row > h: ws.delete_rows(h + 1, ws.max_row - h)
    cols += EXTRA + (['HR_mean'] if idx else [])
    data = []
    if side == 'A':
        for i, item in enumerate(A):
            p, v, mid, ref, hr, note = item[:6]
            cond = item[6] if len(item) > 6 else '静息坐位'
            n = int(''.join(ch for ch in p if ch.isdigit()) or 1)
            vals = dict(zip(EXTRA, [p, v, 'LAB1', mid, ref, '手抄' if mid or ref else '转录', cond, note]))
            put(vals, cols, 40 + n, '年龄')
            put(vals, cols, str(i + 1), '序号')
            put(vals, cols, p, 'ID号')
            put(vals, cols, date_of(p, v), '日期')
            put(vals, cols, hr, 'HR')
            put(vals, cols, 112 + n % 11, 'BSBP')
            put(vals, cols, 70 + n % 9, 'BDBP')
            put(vals, cols, None if n % 3 == 0 else 30 + n % 9, 'SEVR%心内膜下心肌存活率〈100', 'SEVR%')
            put(vals, cols, 104 + n % 12, 'CSBP中心动脉收缩压', 'CSBP')
            put(vals, cols, 38 + n % 9, 'CPP中心脉压）50', 'CPP')
            put(vals, cols, 22 + n % 11, 'Aix%增强指数25-30〉30', 'Aix%')
            put(vals, cols, 74 + n % 8, 'AP')
            put(vals, cols, None if n % 4 == 0 else round(7.2 + (n % 7) * .35, 1), 'PWV7-10〉10', 'PWV')
            put(vals, cols, None, '姓名')
            put(vals, cols, 1 + n % 2, '性别（男1女2）', '性别')
            put(vals, cols, 155 + n % 22, '身高')
            put(vals, cols, None if n % 3 == 0 else round(54 + (n % 17) * 1.9, 1), '体重kg', '体重')
            put(vals, cols, None if n % 5 else '高血压', '疾病史')
            put(vals, cols, None if n % 2 == 0 else '自述无', '高血压史')
            put(vals, cols, '课堂-A' + str(1 + n % 3), '操作者')
            data.append([vals.get(k) for k in cols])
    else:
        for i, (p, v, mid, hr) in enumerate(B):
            n = int(''.join(ch for ch in p if ch.isdigit()) or 1)
            kind = '设备均值' if mid == 'AVG' else '单次读数'
            vals = dict(zip(EXTRA, [p, v, 'LAB1', mid, '', kind, '静息坐位', '虚构采集日志']))
            put(vals, cols, str(i + 1), 'no')
            put(vals, cols, 1 + n % 2, 'sex')
            put(vals, cols, 40 + n, 'age', 'rond-age')
            put(vals, cols, 112 + n % 11, 'bSBP')
            put(vals, cols, 70 + n % 9, 'bDBP')
            put(vals, cols, hr, 'HR')
            put(vals, cols, 40 + n % 9, 'bPP')
            put(vals, cols, 104 + n % 12, 'cSBP')
            put(vals, cols, 38 + n % 9, 'cPP')
            put(vals, cols, 66 + n % 7, 'cDBP')
            put(vals, cols, 22 + n % 11, 'Aix')
            put(vals, cols, 74 + n % 8, 'AP')
            put(vals, cols, None if n % 3 == 0 else 30 + n % 9, 'SEVR')
            put(vals, cols, round(.82 + (n % 9) * .012, 3), 'WHR')
            put(vals, cols, round(20.4 + n * .45, 1), 'BMI')
            put(vals, cols, round(4.1 + n * .08, 2) if n % 2 else None, 'CHO')
            put(vals, cols, None if n % 3 == 0 else round(2.3 + .07 * n, 2), 'LDL')
            put(vals, cols, round(1.2 + n * .05, 2), 'TG')
            put(vals, cols, 300 + n * 3, 'UA')
            put(vals, cols, 88 + n % 15, 'eGFR-EPI')
            put(vals, cols, round(70 + n % 9 + .5, 1), 'HR_mean')
            data.append([vals.get(k) for k in cols])
    if variant == '别名':
        ix = list(reversed(range(len(cols))))
        data = [[r[j] for j in ix] for r in reversed(data)]
        cols = [{'HR': ('登记心率' if not idx else '采集心率'), '采集号': 'ExamID', '就诊号': '访视编码'}.get(cols[j], cols[j]) for j in ix]
    for j, k in enumerate(cols, 1): ws.cell(h, j).value = k
    for i, r in enumerate(data, h + 1):
        for j, val in enumerate(r, 1): ws.cell(i, j).value = val
    name = side + ('-手抄' if not idx else '-科研结构模拟设备') + variant + '.xlsx'
    path = ROOT / 'samples' / name; wb.save(path)
    return dict(name=name, bytes=base64.b64encode(path.read_bytes()).decode(), sha=hashlib.sha256(path.read_bytes()).hexdigest())

if __name__ == '__main__':
    packs = {v or '标准': [make(s, v) for s in 'AB'] for v in ('', '别名')}
    (ROOT / 'samples.js').write_text('window.SAMPLES=' + json.dumps(packs, ensure_ascii=False) + ';', encoding='utf8')
    print('ok')
