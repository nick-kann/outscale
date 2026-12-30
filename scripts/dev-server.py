"""Serve local edits without mixing cached modules from different builds."""

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit


class PreviewHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        route = urlsplit(path).path
        if route.startswith("/pantheon/") or route == "/pantheon":
            path = "/outscale/pantheon/board/dist/play" + route[len("/pantheon"):]
        elif route in ("/team-draft", "/gauntlet"):
            path = "/outscale" + route + ".html"
        elif route in ("/og", "/og-gauntlet"):
            path = route + ".html"
        elif route in ("/robots.txt", "/sitemap.xml"):
            path = "/outscale" + route
        elif route == "/favicon.ico":
            path = "/outscale/brand/favicon.ico"
        return super().translate_path(path)

    def send_head(self):
        # An edit can land within the same second as the previous response.
        del self.headers["If-Modified-Since"]
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 4173), PreviewHandler) as server:
        print("Serving Outscale at http://127.0.0.1:4173/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
