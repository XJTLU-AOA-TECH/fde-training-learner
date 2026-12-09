"""生成课堂原始表。使用固定种子，不使用任何居民资料。"""
import csv
import random
from datetime import date, timedelta

from visit_quality import FIELDS, ROOT


def generate():
    rng = random.Random(20261202)
    rows = []
    for i in range(1, 37):
        person = f"S{i:03}"
        age = 55 if i == 1 else rng.randint(36, 78)
        day = date(2026, 3, 1) + timedelta(days=rng.randrange(80))
        weight, height = rng.randint(52, 86), rng.randint(151, 182)
        sys, dia = rng.randint(105, 144), rng.randint(63, 88)
        count = 4 if i == 1 else rng.choices([1, 2, 3, 4, 5], weights=[5, 6, 5, 3, 1])[0]
        for j in range(count):
            day += timedelta(days=rng.randint(12, 36))
            channel = (["社区门诊", "电话随访", "设备导入", "社区门诊"][j] if i == 1
                       else rng.choice(["社区门诊", "社区门诊", "电话随访", "设备导入"]))
            phone = channel == "电话随访"
            method = "居民口述家测" if phone else "现场测量"
            stamp = day.strftime(rng.choice(["%Y-%m-%d", "%Y/%m/%d", "%Y年%m月%d日"]))
            miss = lambda: rng.choice(["", "未填", "—", "不详"])
            pw = round(rng.uniform(6.1, 11.2), 1)
            unit = rng.choice(["cm/s", "m/s"])
            values = [person, f"{person}-V{j+1}", stamp, f"{rng.randint(8,16):02}:30",
                      channel, f"{['OP','TEL','DEV'][['社区门诊','电话随访','设备导入'].index(channel)]}-{i:03}-{j+1}",
                      age, "不适用" if phone else age+rng.randint(-4, 8),
                      sys+rng.randint(-7, 8), dia+rng.randint(-5, 6), method,
                      "不适用" if phone else (int(round(pw*100)) if unit=="cm/s" else pw),
                      "不适用" if phone else unit, rng.randint(59, 93),
                      height if j == 0 else miss(), weight+rng.randint(-2, 2),
                      rng.choice(["从不","既往","目前","未询问"]), rng.choice(["已审核","已审核","待核对"]),
                      (day+timedelta(days=28)).isoformat() if rng.random()<0.42 else miss()]
            r = dict(zip(FIELDS, map(str, values)))
            if i != 1:
                for k, p in {"收缩压":0.48 if phone else .09,"舒张压":.49 if phone else .08,
                             "心率":.66 if phone else .15,"体重":.48,"测量时间":.13,
                             "模拟血管年龄":0 if phone else .26}.items():
                    if rng.random()<p: r[k]=miss()
                if not phone and rng.random()<.18:
                    r["颈股脉搏波速度"], r["波速单位"] = miss(), miss()
            if i in (6,11) and j==0: r["测量时间"]="10:30"
            if i == 1: r["审核状态"] = "已审核" if j<3 else "待核对"
            if i==1 and j==1: r.update(收缩压="未填",舒张压="—")
            if i==2 and j==0: r["访视日期"]="2026/04/31"
            if i==3 and j==0: r.update(渠道="设备导入",颈股脉搏波速度="865",波速单位="未填")
            if i==4 and j==0: r["居民编号"]=""
            if i==5 and j==0: r["访视编号"]="未填"
            rows.append(r)
            if (i,j) in [(1,0),(9,0),(14,0)]: rows.append(r.copy())
            if (i,j) in [(1,2),(12,0)]:
                rows.append(dict(r, 收缩压=str(sys+19), 来源编号=r["来源编号"]+"-补录", 审核状态="待核对"))
            if (i,j) in [(6,0),(11,0)]:
                rows.append(dict(r, 访视编号=r["访视编号"]+"B", 来源编号=r["来源编号"]+"-转录"))
            if i==8 and j==0:
                rows.append(dict(r, 访视编号=person+"-回访", 来源编号="TEL-008-回访",
                                 测量时间="18:00", 渠道="电话随访", 血压来源="居民口述家测",
                                 颈股脉搏波速度="不适用",波速单位="不适用",模拟血管年龄="不适用"))
    rng.shuffle(rows)
    with (ROOT/"visits.csv").open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, FIELDS)
        writer.writeheader()
        writer.writerows(rows)


if __name__ == "__main__":
    generate()
