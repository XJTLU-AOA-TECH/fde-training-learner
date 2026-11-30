#!/usr/bin/env python3
"""老规矩存档：编号＋sha256 指纹＋索引。死板活由脚本干，不手写。

用法：python3 archive.py <产出文件> [--note 备注] [--dest 目录]
默认存档到当前工作目录 archive/：EV-0001.md 起递增编号（原文照存），
archive/index.md 追加一行（编号/日期/来源/完整 sha256/备注）。
只依赖 Python 标准库。
"""
import argparse
import hashlib
import re
import shutil
import sys
from datetime import date
from pathlib import Path


def main() -> None:
    ap = argparse.ArgumentParser(description="老规矩存档：编号＋指纹＋索引")
    ap.add_argument("file", help="要存档的产出文件")
    ap.add_argument("--note", default="", help="备注（如：材料A／纠正后／材料B）")
    ap.add_argument("--dest", default="archive", help="存档目录（默认当前目录下 archive/）")
    a = ap.parse_args()

    src = Path(a.file)
    if not src.is_file():
        sys.exit(f"文件不存在：{src}")
    dest = Path(a.dest)
    dest.mkdir(parents=True, exist_ok=True)

    nums = [int(m.group(1)) for p in dest.glob("EV-*.md")
            if (m := re.match(r"EV-(\d+)\.md$", p.name))]
    ev = f"EV-{max(nums, default=0) + 1:04d}"
    out = dest / f"{ev}.md"
    shutil.copyfile(src, out)  # 原文照存，指纹可复核
    sha = hashlib.sha256(out.read_bytes()).hexdigest()

    idx = dest / "index.md"
    if not idx.exists():
        idx.write_text("# 存档索引\n\n| 编号 | 日期 | 来源 | sha256 | 备注 |\n|---|---|---|---|---|\n",
                       encoding="utf-8")
    today = date.today().isoformat()
    with idx.open("a", encoding="utf-8") as f:
        f.write(f"| {ev} | {today} | {src.name} | `{sha}` | {a.note} |\n")

    print(f"{ev} 已存档 → {out}")
    print(f"sha256: {sha}")
    print(f"索引: {idx}")


if __name__ == "__main__":
    main()
