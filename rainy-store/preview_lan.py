#!/usr/bin/env python3
"""LAN-only static preview. Only public website assets are served."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import ipaddress
from pathlib import Path
import subprocess
from urllib.parse import unquote, urlsplit
import webbrowser

ROOT = Path(__file__).resolve().parent


class Handler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, '.apk': 'application/vnd.android.package-archive'}

    def send_head(self):
        parts = Path(unquote(urlsplit(self.path).path)).parts[1:]
        allowed_roots = {'site', 'studio', 'downloads'}
        allowed_suffixes = {'.html', '.css', '.js', '.svg', '.png', '.jpg', '.webp', '.ico', '.json', '.apk'}
        path = Path(self.translate_path(self.path)).resolve()
        if (any(p.startswith('.') for p in parts)
                or not path.is_relative_to(ROOT)
                or (len(parts) > 1 and parts[0] not in allowed_roots and parts[:2] != ('vendor', 'three'))
                or (path.is_file() and path.suffix not in allowed_suffixes)):
            self.send_error(404)
            return None
        return super().send_head()

    def list_directory(self, path):
        self.send_error(404)
        return None

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        name = Path(unquote(urlsplit(self.path).path)).name
        if name.endswith('.apk'):
            self.send_header('Content-Disposition', "attachment; filename=\"videopick-debug.apk\"")
        super().end_headers()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--host', help='局域网 IPv4；默认读取 en0，不使用 VPN 路由')
    parser.add_argument('--port', type=int, default=18771)
    parser.add_argument('--no-open', action='store_true')
    args = parser.parse_args()
    host = args.host
    if not host:
        result = subprocess.run(['ipconfig', 'getifaddr', 'en0'], capture_output=True, text=True)
        host = result.stdout.strip()
    try:
        address = ipaddress.IPv4Address(host)
        private_lan = any(address in ipaddress.ip_network(n) for n in ('10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'))
        if not private_lan:
            raise ValueError()
    except (ValueError, ipaddress.AddressValueError):
        raise SystemExit('未找到局域网 IPv4。连接 Wi-Fi 后重试，或使用 --host 指定局域网地址。')
    if not (ROOT / 'downloads/android.json').exists():
        raise SystemExit('请先运行 prepare_android.py 准备 APK（见 ANDROID_DOWNLOAD.md）。')
    try:
        server = ThreadingHTTPServer((host, args.port), partial(Handler, directory=str(ROOT)))
    except OSError as error:
        raise SystemExit(f'无法启动：{error}。请关闭旧预览窗口或通过 --port 更换端口。')
    url = f'http://{host}:{args.port}/site/#download'
    print(f'Android 下载页：{url}\n手机与电脑连接同一 Wi-Fi，保持此窗口开启。\n按 Ctrl+C 停止局域网服务。', flush=True)
    if not args.no_open:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == '__main__':
    main()
