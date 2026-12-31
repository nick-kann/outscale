"""Serve the local build on an ephemeral loopback port during a browser check."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import atexit
import os
import shutil

dist = Path(__file__).resolve().parents[1] / "dist"
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(dist)))
Thread(target=server.serve_forever, daemon=True).start()
atexit.register(server.server_close)
atexit.register(server.shutdown)
base = f"http://127.0.0.1:{server.server_port}/"


def launch(playwright, **options):
    chromium = os.getenv("CHROMIUM") or shutil.which("chromium")
    return playwright.chromium.launch(executable_path=chromium, **options)
