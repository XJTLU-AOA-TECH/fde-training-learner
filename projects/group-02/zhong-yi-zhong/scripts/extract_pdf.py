"""Extract text from text-based (LaTeX / Office-exported) PDFs with no
external dependencies. Suitable for English/ASCII papers; for CJK or scanned
PDFs fall back to rendering pages to images and reading the images.

Usage:
    python extract_pdf.py <pdf> [--out <txt>]

Decompresses FlateDecode content streams, tokenizes text operators
(Tj / TJ / ' / "), reconstructs line breaks from Tm / Td / TD / T*, and
recovers word spaces from TJ kerning gaps. Prints one text chunk per content
stream, separated by a BLOCK marker. Quality stats go to stderr.
"""
import argparse
import re
import sys
import zlib

TOKEN = re.compile(
    rb"/([^\s/\[\]()<>{}]+)"          # name operand (e.g. /F5)
    rb"|\((?:\\.|[^()\\])*\)"         # literal string
    rb"|<[0-9A-Fa-f\s]*>"             # hex string
    rb"|[-+]?\d*\.?\d+"               # number
    rb"|\[|\]|Tj|TJ|'|\"|\bTd\b|\bTD\b|\bT\*|Tm|Tf|BT|ET",
    re.S,
)

ESCAPES = {ord("n"): 10, ord("r"): 13, ord("t"): 9, ord("b"): 8, ord("f"): 12}


def gather_streams(data):
    """Yield raw stream payloads in file order."""
    pos = 0
    while True:
        m = re.search(rb"stream\r?\n", data[pos:])
        if not m:
            return
        start = pos + m.end()
        end = data.find(b"endstream", start)
        if end < 0:
            return
        yield data[start:end]
        pos = end + 9


def decode_literal(tok):
    """Decode a PDF literal string token `( ... )` to text."""
    body = tok[1:-1]
    out = bytearray()
    i, n = 0, len(body)
    while i < n:
        c = body[i]
        if c == 0x5C and i + 1 < n:
            e = body[i + 1]
            if e in ESCAPES:
                out.append(ESCAPES[e])
                i += 2
                continue
            if e in b"()\\":
                out.append(e)
                i += 2
                continue
            if e in b"01234567":
                m = re.match(rb"[0-7]{1,3}", body[i + 1:])
                out.append(int(m.group(0), 8) & 0xFF)
                i += 1 + len(m.group(0))
                continue
            i += 2
            continue
        out.append(c)
        i += 1
    return out.decode("latin-1", "replace")


def decode_hex(tok):
    """Decode a PDF hex string token `< ... >` to text."""
    h = re.sub(rb"\s", b"", tok[1:-1])
    if len(h) % 2:
        h += b"0"
    try:
        return bytes.fromhex(h.decode("ascii")).decode("latin-1", "replace")
    except ValueError:
        return ""


def extract_text(stream):
    """Reconstruct text from one decompressed content stream."""
    out = []
    stack = []
    arr = None
    last_y = None
    for m in TOKEN.finditer(stream):
        g = m.group(0)
        if g.startswith(b"/"):
            continue
        if g.startswith(b"("):
            txt = decode_literal(g)
            if arr is not None:
                arr.append(txt)
            else:
                out.append(txt)
        elif g.startswith(b"<") and not g.startswith(b"<<"):
            txt = decode_hex(g)
            if arr is not None:
                arr.append(txt)
            else:
                out.append(txt)
        elif g == b"[":
            arr = []
        elif g == b"]":
            if arr is not None:
                out.append("".join(x for x in arr if isinstance(x, str)))
                arr = None
        elif g in (b"Tj", b"TJ"):
            continue
        elif g in (b"'", b'"'):
            out.append("\n")
        elif g == b"Tm":
            nums = stack[-6:] if len(stack) >= 6 else []
            if len(nums) == 6:
                y = nums[-1]
                if last_y is not None and abs(y - last_y) > 4:
                    out.append("\n")
                last_y = y
            stack.clear()
        elif g in (b"Td", b"TD"):
            nums = stack[-2:] if len(stack) >= 2 else []
            if len(nums) == 2:
                tx, ty = nums
                if abs(ty) > 1:
                    out.append("\n")
                    last_y = None
                elif tx >= 2:
                    out.append(" ")
            stack.clear()
        elif g == b"T*":
            out.append("\n")
        elif g in (b"BT", b"ET"):
            stack.clear()
        else:
            try:
                v = float(g)
            except ValueError:
                continue
            if arr is not None:
                if v <= -150:  # big kerning gap in a TJ array == word space
                    arr.append(" ")
            else:
                stack.append(v)
    return "".join(out)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("pdf")
    ap.add_argument("--out", help="write text here instead of stdout")
    ap.add_argument("--min-score", type=int, default=3,
                    help="min Tj/TJ/Tm operator count for a stream to count as content")
    args = ap.parse_args()

    data = open(args.pdf, "rb").read()
    chunks = []
    stats = {"streams": 0, "decompressed": 0, "kept": 0}
    for raw in gather_streams(data):
        stats["streams"] += 1
        try:
            dec = zlib.decompress(raw)
        except zlib.error:
            continue
        stats["decompressed"] += 1
        if len(dec) < 50:
            continue
        sample = dec[:40000]
        printable = sum(1 for b in sample if 32 <= b <= 126 or b in (9, 10, 13))
        if printable / len(sample) < 0.85:
            continue
        score = dec.count(b"Tj") + dec.count(b"TJ") + dec.count(b"Tm")
        if score < args.min_score:
            continue
        txt = extract_text(dec)
        if len(txt.strip()) >= 20:
            chunks.append(txt)
            stats["kept"] += 1

    parts = []
    for i, c in enumerate(chunks, 1):
        parts.append(f"===== BLOCK {i} =====\n{c.strip()}\n")
    text = "\n".join(parts)

    print(
        f"[extract] streams={stats['streams']} decompressed={stats['decompressed']} "
        f"kept={stats['kept']} chars={len(text)}",
        file=sys.stderr,
    )
    if len(text) < 200:
        print("[extract] WARNING: almost no text extracted; the PDF is probably "
              "scanned, image-based, or uses an extracted-font encoding. "
              "Render pages to images and read them instead.", file=sys.stderr)

    if args.out:
        try:
            with open(args.out, "w", encoding="utf-8") as fh:
                fh.write(text)
            print(f"[extract] written to {args.out}", file=sys.stderr)
        except OSError as exc:
            print(f"[extract] cannot write {args.out}: {exc}; use stdout redirection",
                  file=sys.stderr)
            sys.exit(1)
    else:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
        print(text)


if __name__ == "__main__":
    main()
