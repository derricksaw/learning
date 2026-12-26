"""Render changed Mermaid sources with locally installed Playwright and Chromium."""

import base64
import hashlib
import shutil

from playwright.sync_api import sync_playwright


def render(codes, mermaid_js):
    images = {}
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=shutil.which("chromium"))
        page = browser.new_page(viewport={"width": 1350, "height": 970})
        page.route("**/*", lambda route: route.abort())
        page.set_content('<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>')
        page.add_script_tag(path=str(mermaid_js))
        page.evaluate("""() => mermaid.initialize({
            startOnLoad: false, theme: 'neutral', securityLevel: 'strict',
            deterministicIds: true, deterministicIDSeed: 'visual-notes', handDrawnSeed: 42,
            flowchart: {htmlLabels: false}, fontFamily: 'Arial'
        })""")
        for code in codes:
            key = "m" + hashlib.sha256(code.encode()).hexdigest()[:12]
            svg = page.evaluate("async ([key, text]) => (await mermaid.render(key, text)).svg", [key, code])
            images[code] = "data:image/svg+xml;base64," + base64.b64encode(svg.encode()).decode()
        browser.close()
    return images
