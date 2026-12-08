#!/usr/bin/env python3
"""Teacher-aligned evidence archiver: EV-0001.md + archive/index.md + SHA256."""
from pathlib import Path
import argparse, hashlib, shutil
from datetime import datetime

ROOT = Path(__file__).resolve().parents[1]
ARCHIVE = ROOT / "archive"
INDEX = ARCHIVE / "index.md"

def digest(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("source", help="要存档的输出文件")
    parser.add_argument("--note", default="", help="材料或测试说明")
    args = parser.parse_args()

    source = Path(args.source)
    if not source.is_absolute():
        source = (Path.cwd() / source).resolve()
    if not source.is_file():
        raise SystemExit(f"找不到产出文件：{source}")

    ARCHIVE.mkdir(parents=True, exist_ok=True)
    nums = []
    for p in ARCHIVE.glob("EV-*"):
        try:
            nums.append(int(p.stem.split("-")[1]))
        except (IndexError, ValueError):
            pass
    eid = f"EV-{max(nums, default=0)+1:04d}"
    dest = ARCHIVE / f"{eid}.md"
    shutil.copyfile(source, dest)
    sha = digest(dest)
    date = datetime.now().astimezone().strftime("%Y-%m-%d %H:%M:%S %z")

    if not INDEX.exists():
        INDEX.write_text(
            "# Evidence Archive Index\n\n"
            "| 编号 | 日期 | 来源文件 | 备注 | SHA256 |\n"
            "|---|---|---|---|---|\n",
            encoding="utf-8"
        )
    with INDEX.open("a", encoding="utf-8") as f:
        f.write(f"| {eid} | {date} | `{source.name}` | {args.note or '—'} | `{sha}` |\n")

    print(f"已存档：{dest.relative_to(ROOT)}")
    print(f"编号：{eid}")
    print(f"SHA256：{sha}")
    print(f"索引：{INDEX.relative_to(ROOT)}")

if __name__ == "__main__":
    main()
