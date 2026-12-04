"""MellstroyUniverse standalone Windows desktop launcher."""

from __future__ import annotations

import ctypes
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import mimetypes
import os
from pathlib import Path
import re
import socketserver
import subprocess
import sys
import threading
import time
import webbrowser

# Must be set before WebView2 environment creation for instant start-menu audio.
os.environ.setdefault("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS", "--autoplay-policy=no-user-gesture-required")


def resource_path(*parts: str) -> Path:
    if hasattr(sys, "_MEIPASS"):
        base = Path(getattr(sys, "_MEIPASS"))
    else:
        base = Path(__file__).resolve().parent.parent
    return base.joinpath(*parts)


MIME_OVERRIDES = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".m4a": "audio/mp4",
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".ogg": "audio/ogg",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".ttf": "font/ttf",
    ".woff2": "font/woff2",
}


class QuietThreadingHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True

    def handle_error(self, request, client_address) -> None:  # noqa: D401
        exc = sys.exc_info()[1]
        if isinstance(exc, (BrokenPipeError, ConnectionResetError, ConnectionAbortedError)):
            return
        super().handle_error(request, client_address)


class RangeGameHandler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, **MIME_OVERRIDES}

    def log_message(self, format: str, *args) -> None:
        return

    def guess_type(self, path: str) -> str:
        ext = os.path.splitext(path)[1].lower()
        if ext in MIME_OVERRIDES:
            return MIME_OVERRIDES[ext]
        guessed, _ = mimetypes.guess_type(path)
        return guessed or "application/octet-stream"

    def end_headers(self) -> None:
        self.send_header("Accept-Ranges", "bytes")
        ext = os.path.splitext(self.path.split("?", 1)[0])[1].lower()
        if ext in ("", ".html", ".js", ".mjs", ".css", ".json"):
            self.send_header("Cache-Control", "no-store, no-cache, must-revalidate")
            self.send_header("Pragma", "no-cache")
        else:
            self.send_header("Cache-Control", "public, max-age=3600")
        super().end_headers()

    def send_head(self):  # type: ignore[override]
        path = self.translate_path(self.path)
        if os.path.isdir(path):
            return super().send_head()

        ctype = self.guess_type(path)
        try:
            f = open(path, "rb")
        except OSError:
            self.send_error(404, "File not found")
            return None

        try:
            fs = os.fstat(f.fileno())
            file_len = fs.st_size
            range_header = self.headers.get("Range")
            if range_header and file_len > 0:
                m = re.match(r"bytes=(\d*)-(\d*)", range_header.strip())
                if m:
                    start_str, end_str = m.groups()
                    if start_str == "" and end_str != "":
                        suffix_len = int(end_str)
                        start = max(0, file_len - suffix_len)
                        end = file_len - 1
                    else:
                        start = int(start_str) if start_str else 0
                        end = int(end_str) if end_str else file_len - 1
                    end = min(end, file_len - 1)
                    if 0 <= start <= end:
                        chunk_len = end - start + 1
                        f.seek(start)
                        self.send_response(206)
                        self.send_header("Content-Type", ctype)
                        self.send_header("Content-Range", f"bytes {start}-{end}/{file_len}")
                        self.send_header("Content-Length", str(chunk_len))
                        self.send_header("Last-Modified", self.date_time_string(fs.st_mtime))
                        self.end_headers()
                        self._range_remaining = chunk_len
                        return f
                    self.send_response(416)
                    self.send_header("Content-Range", f"bytes */{file_len}")
                    self.send_header("Content-Length", "0")
                    self.end_headers()
                    f.close()
                    return None

            self._range_remaining = None
            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(file_len))
            self.send_header("Last-Modified", self.date_time_string(fs.st_mtime))
            self.end_headers()
            return f
        except Exception:
            f.close()
            raise

    def copyfile(self, source, outputfile) -> None:  # type: ignore[override]
        remaining = getattr(self, "_range_remaining", None)
        try:
            if remaining is None:
                super().copyfile(source, outputfile)
                return
            buf_size = 64 * 1024
            while remaining > 0:
                chunk = source.read(min(buf_size, remaining))
                if not chunk:
                    break
                outputfile.write(chunk)
                remaining -= len(chunk)
        except (BrokenPipeError, ConnectionResetError, ConnectionAbortedError):
            return


def start_local_server(web_dir: Path) -> tuple[QuietThreadingHTTPServer, int]:
    handler_cls = partial(RangeGameHandler, directory=str(web_dir))
    # Fixed primary port preserves localStorage progression & settings across restarts.
    for candidate_port in (18766, 18767, 18768, 28766, 0):
        try:
            srv = QuietThreadingHTTPServer(("127.0.0.1", candidate_port), handler_cls)
            port = int(srv.server_address[1])
            thread = threading.Thread(target=srv.serve_forever, daemon=True)
            thread.start()
            return srv, port
        except OSError:
            continue
    raise RuntimeError("Could not bind a local HTTP port for MellstroyUniverse")


def set_windows_app_id() -> None:
    if sys.platform != "win32":
        return
    try:
        ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("MellstroyUniverse.Murino.Desktop.1")
    except Exception:
        pass


def open_fallback_app_window(url: str) -> None:
    edge_paths = [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    ]
    for edge in edge_paths:
        if os.path.isfile(edge):
            user_dir = Path(os.environ.get("LOCALAPPDATA", str(Path.home()))) / "MellstroyUniverse" / "EdgeFallback"
            user_dir.mkdir(parents=True, exist_ok=True)
            proc = subprocess.Popen([edge, f"--app={url}", f"--user-data-dir={user_dir}", "--autoplay-policy=no-user-gesture-required"])
            proc.wait()
            return
    webbrowser.open(url)
    # Keep background server alive cleanly if default browser took over
    try:
        while True:
            time.sleep(1.0)
    except KeyboardInterrupt:
        pass


def main() -> None:
    # Avoid NoneType stream AttributeError under PyInstaller --noconsole
    if sys.stdout is None:
        sys.stdout = open(os.devnull, "w", encoding="utf-8")
    if sys.stderr is None:
        sys.stderr = open(os.devnull, "w", encoding="utf-8")
    set_windows_app_id()
    web_dir = resource_path("web")
    if not web_dir.is_dir():
        web_dir = Path(__file__).resolve().parent.parent / "web"

    ico_path = resource_path("desktop", "MellstroyUniverse.ico")
    if not ico_path.is_file():
        ico_path = Path(__file__).resolve().parent / "MellstroyUniverse.ico"

    storage_dir = Path(os.environ.get("LOCALAPPDATA", str(Path.home()))) / "MellstroyUniverse" / "WebView2Data"
    storage_dir.mkdir(parents=True, exist_ok=True)

    srv, port = start_local_server(web_dir)
    try:
        build_tag = int(web_dir.joinpath("game.js").stat().st_mtime)
    except OSError:
        build_tag = int(time.time())
    game_url = f"http://127.0.0.1:{port}/index.html?b={build_tag}"

    try:
        import webview  # type: ignore

        class DesktopApi:
            def __init__(self) -> None:
                self.win = None

            def toggle_fullscreen(self) -> None:
                if self.win is not None:
                    self.win.toggle_fullscreen()

        api = DesktopApi()
        win = webview.create_window(
            title="MellstroyUniverse",
            url=game_url,
            js_api=api,
            width=1280,
            height=760,
            min_size=(960, 580),
            background_color="#000000",
            resizable=True,
            focus=True,
            text_select=False,
        )
        api.win = win
        webview.start(
            gui="edgechromium",
            private_mode=False,
            storage_path=str(storage_dir),
            icon=str(ico_path) if ico_path.is_file() else None,
        )
    except Exception:
        open_fallback_app_window(game_url)
    finally:
        try:
            srv.shutdown()
            srv.server_close()
        except Exception:
            pass


if __name__ == "__main__":
    main()
