#!/usr/bin/env python3
"""Serve the mobile weather viewer on your trusted local network."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
import json
import socket

ROOT = Path(__file__).resolve().parent
UPSTREAM = {
    "/api/forecast": "https://api.open-meteo.com/v1/forecast",
    "/api/geocode": "https://geocoding-api.open-meteo.com/v1/search",
}

class ViewerHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def send_json(self, status, body):
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parts = urlsplit(self.path)
        if parts.path == "/viewer-config.json":
            self.send_json(200, b'{"localProxy":true}')
            return
        if parts.path in UPSTREAM:
            if len(parts.query) > 12000:
                self.send_json(400, b'{"error":true,"reason":"Query too long"}')
                return
            url = UPSTREAM[parts.path] + ("?" + parts.query if parts.query else "")
            try:
                req = Request(url, headers={"User-Agent": "AerisWeatherViewer/1.0"})
                with urlopen(req, timeout=35) as response:
                    self.send_json(response.status, response.read(16000000))
            except HTTPError as exc:
                self.send_json(exc.code, exc.read(1000000))
            except (URLError, TimeoutError, OSError):
                self.send_json(502, b'{"error":true,"reason":"Weather service unreachable from computer"}')
            return
        super().do_GET()

    def log_message(self, format, *args):
        pass

def local_ip():
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
            sock.connect(("192.0.2.1", 80))
            return sock.getsockname()[0]
    except OSError:
        return "127.0.0.1"

if __name__ == "__main__":
    port = 8080
    print("Weather Map Viewer")
    print("Computer: http://127.0.0.1:8080")
    print("Phone on the same Wi-Fi: http://" + local_ip() + ":8080")
    print("Use ipconfig if the Wi-Fi address differs. Press Ctrl+C to stop.")
    try:
        ThreadingHTTPServer(("0.0.0.0", port), ViewerHandler).serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")

