#!/usr/bin/env python3
"""Writes one page per language, plus i18n.js and sitemap.xml. Run after editing translations."""
import json, pathlib, html
from i18n_extra import EXTRA, MORE
ROOT = pathlib.Path(__file__).parent
SITE = "https://mahab0056.github.io/free-iq-test/"
BASE_KEYS = "name title lead facts start qm qs qr prev next finish result range correct cm cs cr note again privacy".split()
EXTRA_KEYS = "qe ce review yours answer none share save copied b1 b2 b3 b4".split()
RTL = {"ar", "fa", "ur", "he", "ckb"}

base = json.loads((ROOT / "i18n_base.json").read_text())
base.update({c: v.split("|") for c, v in MORE.items()})
T = {}
for code, values in base.items():
    extra = EXTRA[code].split("|")
    assert len(values) == len(BASE_KEYS) and len(extra) == len(EXTRA_KEYS), code
    T[code] = dict(zip(BASE_KEYS + EXTRA_KEYS, values + extra))
(ROOT / "i18n.js").write_text("const I18N=" + json.dumps(T, ensure_ascii=False, indent=0) + ";\n")

LOGO = ('<svg viewBox="0 0 34 34" aria-hidden="true"><rect width="34" height="34" rx="9" fill="#151b33"/>'
        + "".join(f'<circle cx="{x}" cy="{y}" r="3" fill="#fff"/>' for y in (9, 17, 25) for x in (9, 17, 25) if (x, y) != (25, 25))
        + '<circle cx="25" cy="25" r="4.5" fill="#ffc933"/></svg>')
FAVICON = "data:image/svg+xml," + LOGO.replace('<svg ', "<svg xmlns='http://www.w3.org/2000/svg' ").replace('"', "'").replace("#", "%23").replace("<", "%3C").replace(">", "%3E")
ALTERNATES = "".join(f'<link rel="alternate" hreflang="{c}" href="{SITE}{c}/">\n' for c in T) + f'<link rel="alternate" hreflang="x-default" href="{SITE}">\n'

def page(code, path):
    t, up = T[code], "../" if path else ""
    esc = html.escape
    title, lead = esc(t["title"]) + " | Nabih", esc(t["lead"])
    fixed = f' data-lang="{code}"' if path else ""
    return f'''<!DOCTYPE html>
<html lang="{code}" dir="{"rtl" if code in RTL else "ltr"}">
<head>
<meta charset="utf-8">
<title>{title}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="{lead}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{lead}">
<meta property="og:url" content="{SITE}{path}">
<meta property="og:type" content="website">
<link rel="canonical" href="{SITE}{path}">
{ALTERNATES}<link rel="icon" href="{FAVICON}">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;700;800&family=Vazirmatn:wght@400;500;700;800&display=swap">
<link rel="stylesheet" href="{up}style.css">
</head>
<body data-base="{up}"{fixed}>
<div class="wrap">
<header><a class="logo" href="{up or "./"}" dir="ltr">{LOGO}Nabih</a><select id="lang" aria-label="Language"></select></header>
<main id="app"><section class="hero"><h1>{esc(t["title"])}</h1><p>{lead}</p></section></main>
</div>
<script src="{up}i18n.js"></script>
<script src="{up}app.js"></script>
</body>
</html>
'''

(ROOT / "index.html").write_text(page("en", ""))
for code in T:
    (ROOT / code).mkdir(exist_ok=True)
    (ROOT / code / "index.html").write_text(page(code, code + "/"))
urls = [SITE] + [f"{SITE}{c}/" for c in T]
(ROOT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + "".join(f"<url><loc>{u}</loc></url>\n" for u in urls) + "</urlset>\n")
print(len(T), "languages")
