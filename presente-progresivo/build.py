"""Build downloadable, offline copies of the Presente progresivo app.

Run from anywhere:  python3 presente-progresivo/build.py

Outputs (in presente-progresivo/dist/, not committed):
  presente-progresivo-offline.html  One file with photos and fonts inside.
                                    Double-click to open on a computer or
                                    Chromebook; no internet needed.
  presente-progresivo-app/          Installable web app (manifest + service
                                    worker). Host it on any HTTPS site, open
                                    it once on an iPad, then Add to Home
                                    Screen; it keeps working offline.
  presente-progresivo-app.zip       The same folder, zipped.
"""
import base64
import json
import re
import shutil
import zipfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
DIST = HERE / "dist"
APP = DIST / "presente-progresivo-app"
GOOGLE_FONTS = re.compile(r'<link rel="preconnect"[^>]*>\n<link href="https://fonts\.googleapis\.com[^>]*>\n')
PHOTO_EXPR = "photo:'img/'+a[1]"
VERSION = "pp-v1"


def b64(path):
    return base64.b64encode(path.read_bytes()).decode()


def make_icons(dest):
    font_path = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
    for size in (180, 192, 512):
        im = Image.new("RGB", (size, size), "#d4006f")
        d = ImageDraw.Draw(im)
        big = ImageFont.truetype(font_path, int(size * 0.30))
        small = ImageFont.truetype(font_path, int(size * 0.17))
        d.rounded_rectangle([size * .1, size * .58, size * .9, size * .84], radius=size * .06, fill="#ffb400")
        d.text((size / 2, size * .36), "está", font=big, fill="white", anchor="mm")
        d.text((size / 2, size * .71), "-ando", font=small, fill="#22102e", anchor="mm")
        im.save(dest / f"icon-{size}.png")


def main():
    src = (HERE / "index.html").read_text(encoding="utf-8")
    assert GOOGLE_FONTS.search(src) and PHOTO_EXPR in src, "index.html changed; update build.py"
    shutil.rmtree(DIST, ignore_errors=True)
    APP.mkdir(parents=True)

    # 1. Single offline file: fonts and photos inlined as data URIs.
    fonts_css = (HERE / "fonts" / "fonts.css").read_text()
    for woff in (HERE / "fonts").glob("*.woff2"):
        fonts_css = fonts_css.replace(f"url({woff.name})", f"url(data:font/woff2;base64,{b64(woff)})")
    photos = {p.name: "data:image/jpeg;base64," + b64(p) for p in sorted((HERE / "img").glob("*.jpg"))}
    one = GOOGLE_FONTS.sub(lambda m: f"<style>\n{fonts_css}</style>\n", src)
    one = one.replace(PHOTO_EXPR, "photo:IMG[a[1]]")
    one = one.replace("<script>\n{", "<script>\nconst IMG=" + json.dumps(photos) + ";\n{", 1)
    (DIST / "presente-progresivo-offline.html").write_text(wrap(one), encoding="utf-8")

    # 2. Installable web app folder.
    shutil.copytree(HERE / "img", APP / "img")
    shutil.copytree(HERE / "fonts", APP / "fonts")
    make_icons(APP)
    files = ["./", "index.html", "manifest.webmanifest", "fonts/fonts.css", "icon-180.png", "icon-192.png", "icon-512.png"]
    files += [f"fonts/{p.name}" for p in sorted((APP / "fonts").glob("*.woff2"))]
    files += [f"img/{p.name}" for p in sorted((APP / "img").glob("*.jpg"))]
    (APP / "manifest.webmanifest").write_text(json.dumps({
        "name": "Presente progresivo",
        "short_name": "Progresivo",
        "start_url": "./",
        "display": "standalone",
        "background_color": "#ffffff",
        "theme_color": "#d4006f",
        "icons": [{"src": f"icon-{s}.png", "sizes": f"{s}x{s}", "type": "image/png"} for s in (192, 512)],
    }, indent=2), encoding="utf-8")
    (APP / "sw.js").write_text(
        f"const CACHE='{VERSION}';\nconst FILES={json.dumps(files)};\n"
        "self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});\n"
        "self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});\n"
        "self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});\n",
        encoding="utf-8")
    app = GOOGLE_FONTS.sub(
        '<link rel="stylesheet" href="fonts/fonts.css">\n'
        '<link rel="manifest" href="manifest.webmanifest">\n'
        '<link rel="apple-touch-icon" href="icon-180.png">\n'
        '<meta name="apple-mobile-web-app-capable" content="yes">\n'
        '<meta name="apple-mobile-web-app-title" content="Progresivo">\n'
        '<meta name="theme-color" content="#d4006f">\n', src)
    app = app.replace("</script>", "if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))navigator.serviceWorker.register('sw.js').catch(()=>{});\n</script>", 1)
    (APP / "index.html").write_text(wrap(app), encoding="utf-8")

    with zipfile.ZipFile(DIST / "presente-progresivo-app.zip", "w", zipfile.ZIP_DEFLATED) as z:
        for p in sorted(APP.rglob("*")):
            z.write(p, p.relative_to(DIST))
    for p in sorted(DIST.iterdir()):
        size = p.stat().st_size if p.is_file() else sum(f.stat().st_size for f in p.rglob("*"))
        print(f"{p.name}: {size / 1e6:.1f} MB")


def wrap(page):
    """Give the page the document skeleton the artifact host normally adds."""
    title_end = page.index("</title>") + len("</title>")
    head_part, rest = page[:title_end], page[title_end:]
    split = rest.index("\n<header")
    return ('<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n' + head_part + rest[:split]
            + '\n<style>body{margin:0}html{-webkit-text-size-adjust:100%}</style>\n</head>\n<body>' + rest[split:] + "\n</body>\n</html>\n")


if __name__ == "__main__":
    main()
