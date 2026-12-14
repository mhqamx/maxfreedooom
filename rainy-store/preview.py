#!/usr/bin/env python3
"""Start the standalone preview, or reuse an already-running copy."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import urllib.request
import webbrowser

root = Path(__file__).resolve().parent
for port in range(18761, 18771):
    url = f"http://127.0.0.1:{port}/"
    try:
        server = ThreadingHTTPServer(("127.0.0.1", port), partial(SimpleHTTPRequestHandler, directory=str(root)))
        break
    except OSError:
        try:
            with urllib.request.urlopen(url + "scene.js", timeout=1) as response:
                if response.read() == (root / "scene.js").read_bytes():
                    print(f"预览已在运行：{url}")
                    webbrowser.open(url)
                    raise SystemExit(0)
        except (OSError, urllib.error.URLError):
            pass
else:
    raise SystemExit("18761–18770 端口均被占用，请关闭旧的预览服务后重试。")
print(f"夜灯商店：{url}\n关闭此窗口或按 Ctrl+C 停止服务。", flush=True)
webbrowser.open(url)
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
finally:
    server.server_close()
