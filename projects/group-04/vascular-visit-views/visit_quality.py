"""从访视 CSV 重算质量报告和选定居民的两份独立课堂页面。"""
import argparse
import csv
from collections import Counter, defaultdict
from datetime import datetime
from decimal import Decimal, InvalidOperation
from html import escape
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
SCHEMA = {
    "居民编号": ("—", "虚构居民标识；空值不能归属到个人"),
    "访视编号": ("—", "来源系统的业务编号，补录时可能重复"),
    "访视日期": ("日期", "原始访视日期，允许横线、斜线、中文年月日"),
    "测量时间": ("时:分", "记录时刻，用于区分同日多次接触"),
    "渠道": ("—", "社区门诊、设备导入或电话随访"),
    "来源编号": ("—", "模拟来源表单编号；同一表单可被重复导入"),
    "实际年龄": ("岁", "访视时登记的周岁"),
    "模拟血管年龄": ("岁", "人工设定的演示字段，无临床估算含义"),
    "收缩压": ("mmHg", "血压的高压读数，来源见血压来源"),
    "舒张压": ("mmHg", "血压的低压读数，独立保留缺项"),
    "血压来源": ("—", "现场测量或居民口述家测，不能混作同一测量方法"),
    "颈股脉搏波速度": ("见波速单位", "原始颈股段波速数值，与单位一起解释"),
    "波速单位": ("m/s 或 cm/s", "1 m/s = 100 cm/s；单位不详时保留原值"),
    "心率": ("次/分", "本次记录的心率"),
    "身高": ("cm", "本次表单登记的身高；后续访视可能未再填写"),
    "体重": ("kg", "本次表单登记的体重"),
    "吸烟状态": ("—", "居民自述；未询问属于缺失"),
    "审核状态": ("—", "来源表的审核标记，另须核对记录冲突"),
    "预约日期": ("日期", "当时登记的预约；空白表示未记录"),
}
FIELDS = list(SCHEMA)
EMPTY = {"", "—", "未填", "不详", "未询问"}
NA = "不适用"


def dt(s):
    for fmt in ("%Y-%m-%d","%Y/%m/%d","%Y年%m月%d日"):
        try:
            return datetime.strptime(s, fmt).date().isoformat()
        except ValueError:
            pass
    return ""


def display(v):
    return "未记录" if v in EMPTY else v


def wave(r):
    val, unit = r["颈股脉搏波速度"], r["波速单位"]
    if val in EMPTY or val == NA:
        return display(val)
    if unit not in ("m/s","cm/s"):
        return "单位待核对"
    try:
        n = Decimal(val)
        if not n.is_finite(): return "数值待核对"
        return f"{n / (100 if unit=='cm/s' else 1):f} m/s"
    except InvalidOperation:
        return "数值待核对"


def load():
    with (ROOT/"visits.csv").open(encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        if reader.fieldnames != FIELDS: raise ValueError("CSV 表头与本版字段字典不符")
        rows = []
        for i, r in enumerate(reader, 2):
            if None in r or None in r.values():
                raise ValueError(f"CSV 第 {i} 行的列数和表头不符")
            rows.append(dict(r, row=f"L{i}"))
        return rows


def analyze(rows):
    issues, copies, blocked = [], set(), defaultdict(list)
    reasons = defaultdict(list)
    def flag(label, group, detail, hold=True):
        ids = [r["row"] for r in group]
        issues.append((label, "、".join(ids), detail))
        for k in ids:
            reasons[k].append(label)
            if hold: blocked[k].append(label)
    seen, groups, slots = {}, defaultdict(list), defaultdict(list)
    for r in rows:
        identity = tuple(r[k] for k in FIELDS)
        if identity in seen:
            copies.add(r["row"])
            flag("完全重复上报", [seen[identity],r], "全部原始字段相同，展示时保留首行", False)
            continue
        seen[identity] = r
        person, event = r["居民编号"], r["访视编号"]
        if person in EMPTY: flag("记录归属：居民编号缺失", [r], "来源表需补居民编号")
        if event in EMPTY: flag("访视定位：访视编号缺失", [r], "来源表需补访视编号")
        if not dt(r["访视日期"]):
            label = "日期检查：访视日期缺失" if r["访视日期"] in EMPTY else "日期检查：访视日期无法识别"
            flag(label, [r], r["访视日期"] or "空白")
        wave_status = wave(r)
        if wave_status == "单位待核对":
            label = "测量单位检查：波速单位缺失" if r["波速单位"] in EMPTY else "测量单位检查：波速单位无法识别"
            flag(label,[r],f'原始单位 {display(r["波速单位"])}')
        if wave_status == "数值待核对":
            flag("测量格式检查：波速数值无法识别", [r], r["颈股脉搏波速度"])
        if person not in EMPTY and event not in EMPTY: groups[person,event].append(r)
        if person not in EMPTY and dt(r["访视日期"]) and r["测量时间"] not in EMPTY:
            slots[person,dt(r["访视日期"]),r["测量时间"]].append(r)
    for (person,event),group in groups.items():
        if len(group)>1:
            changed = [k for k in FIELDS if len({r[k] for r in group})>1]
            flag("版本核对：同一访视编号的记录内容不同",group,person+" / "+event+"；差异字段："+ "、".join(changed))
    for key,group in slots.items():
        if len({r["访视编号"] for r in group})>1:
            flag("访视核对：同一时刻有多个访视编号",group," / ".join(key)+"；需人工确认是否两次接触")
    return issues, copies, blocked, reasons


def report(rows, issues, copies):
    n=len(rows)
    lines=["# 社区随访数据体检 · 全合成","",
           f"原始表共 {n} 行，含 {len(copies)} 条完全相同的额外上报。下表按原始行计数，含重复上报；L2 代表表头后的第一条记录。","",
           "缺失比例 = 缺失行数 ÷ 适用行数。空白、—、未填、不详、未询问计为缺失；明确写“不适用”的行从该字段分母排除。格式错误单列，仍算已填写。比例用于练习，不能外推到社区人群。","",
           "| 字段 | 单位 | 含义 | 缺失行 | 不适用行 | 适用行 | 缺失比例 |","|---|---|---|---:|---:|---:|---:|"]
    for k,(unit,meaning) in SCHEMA.items():
        missing=sum(r[k] in EMPTY for r in rows)
        na=sum(r[k]==NA for r in rows)
        pct=f"{missing/(n-na):.1%}" if n>na else "—"
        lines.append(f"| {k} | {unit} | {meaning} | {missing} | {na} | {n-na} | {pct} |")
    lines+=["","## 电话随访为何显得更稀疏","",
            "| 渠道 | 原始行 | 收缩压缺失 | 体重缺失 | 波速不适用 |","|---|---:|---:|---:|---:|"]
    for channel in sorted({r["渠道"] for r in rows}):
        part=[r for r in rows if r["渠道"]==channel]
        lines.append(f'| {channel} | {len(part)} | {sum(r["收缩压"] in EMPTY for r in part)} | {sum(r["体重"] in EMPTY for r in part)} | {sum(r["颈股脉搏波速度"]==NA for r in part)} |')
    lines+=["","## 重复访视与其他待核对记录","","完全相同的上报折叠展示。相同业务编号内容不同、或同一居民同一时刻出现多个编号，均保留候选原行，交给医生核对。同日不同时刻可以是两次访视。","",
            "| 类别 | CSV 行号 | 依据 |","|---|---|---|"]
    lines += [f"| {a} | {b} | {c} |" for a,b,c in issues]
    (ROOT/"数据体检.md").write_text("\n".join(lines)+"\n",encoding="utf-8")


def table(headers, records):
    return ("<div class='scroll'><table><thead><tr>"+''.join(f"<th>{escape(x)}</th>" for x in headers)
            +"</tr></thead><tbody>"+''.join("<tr>"+''.join(f"<td>{escape(display(x))}</td>" for x in row)+"</tr>" for row in records)+"</tbody></table></div>")


def disposition(r, copies, blocked):
    """每个原始行归入一个结果；同一行可同时有多个待核对原因。"""
    if r["row"] in copies:
        return "已折叠", ("重复上报：与另一条记录完全相同",)
    why = []
    status = r["审核状态"]
    if status == "待核对":
        why.append("来源审核：原表标记为待核对")
    elif status in EMPTY:
        why.append("来源审核：审核状态缺失")
    elif status != "已审核":
        why.append("来源审核：审核状态无法识别")
    why.extend(blocked.get(r["row"], ()))
    return ("待核对", tuple(why)) if why else ("可展示", ())


def visible(r, copies, blocked):
    return disposition(r,copies,blocked)[0]=="可展示"


def catalog(rows, copies, blocked):
    counts=defaultdict(list)
    for r in rows:
        counts[r["居民编号"]].append(r)
    lines=["# 全合成课堂样本目录", "", "原始行包括重复上报。居民可见数按当前审核和质量规则计算。", "",
           "| 居民编号 | 原始上报行 | 居民可见访视 |", "|---|---:|---:|"]
    for person,group in sorted(counts.items()):
        lines.append(f'| {person or "编号缺失"} | {len(group)} | {sum(visible(r,copies,blocked) for r in group)} |')
    (ROOT/"样本目录.md").write_text("\n".join(lines)+"\n",encoding="utf-8")


def render(person, rows, copies, blocked, reasons, doctor):
    role="医生" if doctor else "居民"
    matched=[r for r in rows if r["居民编号"]==person]
    part=[r for r in matched if doctor or visible(r,copies,blocked)]
    part.sort(key=lambda r:(dt(r["访视日期"]) or "0000",r["测量时间"]), reverse=True)
    h=lambda t: "<h2>"+escape(t)+"</h2>"
    if doctor:
        body=h("原始访视与核对事项")+table(
            ["原始行","访视编号","日期","时间","渠道","来源表单","原表审核状态","居民端状态","处理原因"],
            [[r["row"],r["访视编号"],r["访视日期"],r["测量时间"],r["渠道"],r["来源编号"],r["审核状态"],state,
              "；".join(why) or ("保留首条，其余相同上报已折叠" if "完全重复上报" in reasons[r["row"]] else "通过展示检查")]
             for r in part for state,why in [disposition(r,copies,blocked)]])
        body+=h("测量明细")+table(["原始行","实际年龄（岁）","模拟血管年龄（岁）","收缩压 / 舒张压（mmHg）","血压来源","原始波速","原始单位","统一波速","心率（次/分）","身高（cm）","体重（kg）","吸烟自述","当时预约"],[
            [r["row"],r["实际年龄"],r["模拟血管年龄"],display(r["收缩压"])+" / "+display(r["舒张压"]),r["血压来源"],r["颈股脉搏波速度"],r["波速单位"],wave(r),r["心率"],r["身高"],r["体重"],r["吸烟状态"],r["预约日期"]] for r in part])
    else:
        outcomes=Counter(disposition(r,copies,blocked) for r in matched)
        body=f"<p>匹配到 {len(matched)} 条原始上报，其中 {len(part)} 条可展示。</p>"
        if part:
            body+=h("我的已审核随访")+table(
            ["访视日期","联系方式","实际年龄（岁）","模拟血管年龄（岁）","收缩压 / 舒张压（mmHg）","当时登记的预约"],
            [[dt(r["访视日期"]),r["渠道"],r["实际年龄"],r["模拟血管年龄"],display(r["收缩压"])+" / "+display(r["舒张压"]),r["预约日期"]] for r in part])
        held=[[state,str(count),"；".join(why)] for (state,why),count in sorted(outcomes.items()) if why]
        if held:
            body+=h("其余上报的处理情况")+table(["处理状态","上报条数","环节与原因"],held)
    doc=f"""<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{role}随访卡 · {person}</title><style>*{{box-sizing:border-box}}body{{margin:0;background:#f3f6f3;color:#163a35;font:16px/1.65 system-ui,sans-serif}}main{{margin:5vh auto;max-width:1250px;padding:24px;border-top:5px solid #31735f}}h1{{font-size:2.1rem}}h2{{font-size:1.25rem;margin-top:2rem}}.scroll{{overflow:auto;background:white;border-radius:10px}}table{{width:100%;border-collapse:collapse;white-space:nowrap}}td,th{{padding:.8rem;text-align:left;border-bottom:1px solid #dbe6df}}th{{background:#e0ece5}}</style><main><p>社区随访课堂 · {person}</p><h1>{role}随访卡</h1><p>全合成 · 模拟血管年龄仅作课堂演示</p>{body}</main></html>"""
    (ROOT/f"{role}示例-{person}.html").write_text(doc,encoding="utf-8")


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--resident",default="S001")
    person=parser.parse_args().resident
    if not re.fullmatch(r"S[0-9]{3}",person):
        parser.error("编号格式检查：请输入大写 S 和三位数字，例如 S008。")
    try:
        rows=load()
    except (OSError, ValueError, csv.Error) as e:
        parser.exit(1,f"数据读取失败：{e}。请检查 visits.csv，本次未生成新卡。\n")
    if not any(r["居民编号"]==person for r in rows):
        parser.error(f"编号匹配：原始表中没有居民编号 {person} 的记录。请核对编号或数据来源。")
    issues,copies,blocked,reasons=analyze(rows)
    try:
        report(rows,issues,copies)
        catalog(rows,copies,blocked)
        for doctor in (True,False): render(person,rows,copies,blocked,reasons,doctor)
    except OSError as e:
        parser.exit(1,f"结果写入失败：{e}。本次输出不完整，请检查文件位置和写入权限。\n")
    print(len(rows), dict(Counter(i[0] for i in issues)))
