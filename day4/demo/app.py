import http.server, json, os, threading

PORT = int(os.environ.get("PORT", "8000"))
visits = 0
lock = threading.Lock()

PAGE = """<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>FDE Demo Product</title>
<style>
body{font-family:system-ui,sans-serif;max-width:46rem;margin:10vh auto;padding:0 1.5rem}
h1{font-size:6rem;line-height:1;margin:1rem 0}
</style>
<p>FDE Demo Product</p>
<h1 id="n">__VISITS__</h1>
<p>同一个地址，同一个数。每打开本页一次，页面访问计数 +1。<b>页面访问次数，不是独立访客数。</b></p>
<p>数字在服务器上的这个容器里。让旁边的人也打开同一个网址，看它涨。</p>
<p><a href="/">再打开一次</a> · <a href="/api/health">/api/health</a></p>
<script>
setInterval(async () => {
  try { document.getElementById('n').textContent = (await (await fetch('/api/health', {cache: 'no-store'})).json()).visits; } catch (e) {}
}, 2000);
</script>
</html>"""

class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        global visits
        path = self.path.split("?", 1)[0]
        if path == "/api/health":
            with lock:
                n = visits
            body = json.dumps({"ok": True, "product": "fde-demo", "version": "v2", "visits": n}).encode()
            ctype = "application/json"
        elif path in ("/", "/index.html"):
            with lock:
                visits += 1
                n = visits
            body = PAGE.replace("__VISITS__", str(n)).encode()
            ctype = "text/html; charset=utf-8"
        elif path == "/favicon.ico":
            self.send_response(204); self.end_headers(); return
        else:
            self.send_response(404); self.end_headers(); return
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args):
        pass

http.server.ThreadingHTTPServer(("0.0.0.0", PORT), H).serve_forever()
