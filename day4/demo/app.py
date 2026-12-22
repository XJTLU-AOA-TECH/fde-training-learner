#!/usr/bin/env python3
"""FDE Day 4 demo: one page + one API + one shared page-view counter.

GET /            -> HTML page; increments the shared page-view counter
GET /api/health  -> JSON with the current count (does not increment)
GET /favicon.ico -> 204 (does not increment)

The count is stored in DATA_DIR/visits.sqlite (default /data), so it survives
a container restart. It is a page-view count, not a unique-visitor count.
"""
import http.server
import json
import os
import sqlite3
import threading
import urllib.parse

PORT = int(os.environ.get("PORT", "8000"))
DATA_DIR = os.environ.get("DATA_DIR", "/data")
DB_PATH = os.path.join(DATA_DIR, "visits.sqlite")
_LOCK = threading.Lock()


def _connect():
    os.makedirs(DATA_DIR, exist_ok=True)
    con = sqlite3.connect(DB_PATH, timeout=10, isolation_level=None)
    con.execute("PRAGMA journal_mode=WAL")
    con.execute(
        "CREATE TABLE IF NOT EXISTS counter "
        "(id INTEGER PRIMARY KEY CHECK (id = 1), visits INTEGER NOT NULL)"
    )
    con.execute("INSERT OR IGNORE INTO counter (id, visits) VALUES (1, 0)")
    return con


def bump():
    """Increment and return the shared page-view counter."""
    with _LOCK:
        con = _connect()
        try:
            con.execute("BEGIN IMMEDIATE")
            con.execute("UPDATE counter SET visits = visits + 1 WHERE id = 1")
            value = con.execute("SELECT visits FROM counter WHERE id = 1").fetchone()[0]
            con.execute("COMMIT")
            return value
        finally:
            con.close()


def current_visits():
    with _LOCK:
        con = _connect()
        try:
            return con.execute("SELECT visits FROM counter WHERE id = 1").fetchone()[0]
        finally:
            con.close()


PAGE = """<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>FDE Demo Product</title>
<style>
:root{color-scheme:light}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;background:#f4f4f2;color:#232323}
main{width:min(720px,100%)}
h1{font-size:clamp(40px,8vw,84px);line-height:1.02;margin:0 0 20px}
.count{font-size:clamp(88px,24vw,220px);font-weight:800;line-height:.9;letter-spacing:-.05em;margin:28px 0}
.label{font-size:15px;font-weight:700;letter-spacing:.08em;color:#6d8400}
p{font-size:18px;line-height:1.65}
a{color:#232323}
small{color:#666;font-size:14px}
</style>
</head>
<body>
<main>
<div class="label">FDE DEMO PRODUCT · SHARED PAGE VIEWS</div>
<div class="count" id="visits">__VISITS__</div>
<h1>同一个地址，<br>同一个数。</h1>
<p>每打开这个页面一次，这个数就 +1。它存在服务器上，不是你的浏览器里。让旁边的人也打开同一个网址，看数涨。</p>
<p><a href="/">再打开一次</a> · <a href="/api/health">/api/health</a></p>
<p><small>这是页面访问次数（page views），不是独立访客数。Built on a laptop, pushed to the registry, run on the server.</small></p>
</main>
<script>
(async () => {
  try {
    const r = await fetch('/api/health', {cache: 'no-store'});
    const d = await r.json();
    if (d.ok) document.getElementById('visits').textContent = d.visits;
    setInterval(async () => {
      try {
        const x = await fetch('/api/health', {cache: 'no-store'});
        const y = await x.json();
        if (y.ok) document.getElementById('visits').textContent = y.visits;
      } catch (e) {}
    }, 2000);
  } catch (e) {}
})();
</script>
</body>
</html>"""


class H(http.server.BaseHTTPRequestHandler):
    def _reply(self, code, body, content_type):
        self.send_response(code)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urllib.parse.urlsplit(self.path).path
        if path == "/api/health":
            payload = {
                "ok": True,
                "product": "fde-demo",
                "version": "v2",
                "visits": current_visits(),
            }
            self._reply(200, json.dumps(payload).encode(), "application/json")
        elif path in ("/", "/index.html"):
            self._reply(200, PAGE.replace("__VISITS__", str(bump())).encode(), "text/html; charset=utf-8")
        elif path == "/favicon.ico":
            self.send_response(204)
            self.send_header("Content-Length", "0")
            self.end_headers()
        else:
            self._reply(404, b"not found", "text/plain; charset=utf-8")

    def log_message(self, *args):
        pass


if __name__ == "__main__":
    http.server.ThreadingHTTPServer(("0.0.0.0", PORT), H).serve_forever()
