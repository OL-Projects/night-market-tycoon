#!/usr/bin/env python3
"""shoot.py — take the entry's screenshots with headless Chrome from the game's own code.

Each shot is one page load of game/index.html with ?shot=<scene>&seed=1, rendered at 1280x720,
saved as JPEG under screenshots/. This is the only way the images are made: no compositing,
no edits, no borrowed art.
"""
import json
import os
import subprocess
import sys
import time
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PORT = 8731
SHOTS = [
    {"name": "1-title.jpg", "query": "?shot=title&seed=1", "desc": "title screen"},
    {"name": "2-build.jpg", "query": "?shot=build&seed=1", "desc": "empty lots and the build panel"},
    {"name": "3-crowd.jpg", "query": "?shot=crowd&seed=1", "desc": "a full yard serving the crowd"},
    {"name": "4-profit.jpg", "query": "?shot=profit&seed=1", "desc": "the profit screen closing a night"},
]


def serve():
    proc = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1"],
        cwd=HERE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    for _ in range(50):
        try:
            urllib.request.urlopen(f"http://127.0.0.1:{PORT}/game/index.html", timeout=0.5)
            return proc
        except Exception:
            time.sleep(0.1)
    raise SystemExit("server did not start")


def shoot(server, shot, quality=88):
    out = os.path.join(HERE, "screenshots", shot["name"])
    url = f"http://127.0.0.1:{PORT}/game/index.html{shot['query']}"
    cmd = [
        CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars",
        "--force-device-scale-factor=1", "--window-size=1280,720",
        "--virtual-time-budget=4000",
        f"--screenshot={out}",
        url,
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    if not os.path.exists(out):
        print(res.stdout[-2000:], res.stderr[-2000:])
        raise SystemExit(f"no screenshot for {shot['name']}")
    return out, res.stderr


def main():
    server = serve()
    try:
        manifest = []
        for shot in SHOTS:
            out, err = shoot(server, shot)
            size = os.path.getsize(out)
            manifest.append({"name": shot["name"], "desc": shot["desc"], "bytes": size})
            print(f"{shot['name']}: {size} bytes")
            if "Uncaught" in err or "ERROR" in err and "console" in err:
                print(err[-1500:])
    finally:
        server.terminate()
    print(json.dumps(manifest, indent=1))


if __name__ == "__main__":
    main()
