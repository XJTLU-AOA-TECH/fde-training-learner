import http.server, json, os
PORT = int(os.environ.get("PORT", "8000"))
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/api/health":
            body = json.dumps({"ok": True, "product": "fde-demo", "version": "v1"}).encode()
            ct = "application/json"
        else:
            body = b"<h1>FDE Demo Product</h1><p>One page + one API. Built on a laptop, pushed to the registry, run on the server.</p><p><a href='/api/health'>/api/health</a></p>"
            ct = "text/html; charset=utf-8"
        self.send_response(200); self.send_header("Content-Type", ct)
        self.send_header("Content-Length", str(len(body))); self.end_headers(); self.wfile.write(body)
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(("0.0.0.0", PORT), H).serve_forever()
