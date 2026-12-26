"""Exercise the generated file in a headless browser with outbound requests blocked."""

import json
import shutil
from pathlib import Path

from playwright.sync_api import sync_playwright

BOOK = Path(__file__).resolve().parents[2] / "learning-path.html"


def run(browser):
    errors, network = [], []
    context = browser.new_context(viewport={"width": 1280, "height": 900})
    reader = context.new_page()
    reader.set_default_timeout(12000)
    reader.on("pageerror", lambda error: errors.append(str(error)))
    home = "https://reader.invalid/"

    def serve(route):
        if route.request.url == home:
            route.fulfill(path=BOOK, content_type="text/html")
        else:
            network.append(route.request.url)
            route.abort()

    reader.context.route("**/*", serve)
    reader.goto(home)
    find = reader.locator
    catalog = json.loads(find("#catalog").text_content())
    topics = catalog["topics"]

    def arrived(n):
        section = topics[str(n)]["href"].split("#")[1]
        reader.wait_for_function(
            "key => document.querySelector('iframe').dataset.section === key", arg=section,
            polling=40
        )
        assert find("#trail").inner_text().endswith(topics[str(n)]["title"])

    assert find("[data-num]").count() == len(topics)
    for i, route in enumerate(catalog["routes"]):
        find("#routes button").nth(i).click()
        assert find("[data-num]").count() == len(route["ids"])
        find("#guide button").click()
        for j, number in enumerate(route["ids"]):
            if j:
                find("#later").click()
            arrived(number)
        assert find("#later").is_disabled()
        find("#prior").click()
        arrived(route["ids"][-2])
        find("#library").click()

    find("#reset").click()
    find("#search").fill("path 009")
    assert find("[data-num]").count() == 1
    find(".go").press("Enter")
    arrived(9)
    find("#save").click()
    find("#library").click()
    assert find(".go").evaluate("button => button === document.activeElement")
    find("[data-view=saved]").click()
    assert find("[data-num]").count() == 1
    reader.reload()
    find("[data-view=saved]").click()
    other = reader.context.new_page()
    other.goto(home)
    other.locator('[data-save="13"]').click()
    find('[data-save="13"]').wait_for()
    find('[data-save="9"]').click()
    assert find("[data-num]").count() == 1
    other.locator('[data-save="9"][aria-pressed=false]').wait_for()
    other.close()
    find('[data-save="13"]').click()
    assert find("[data-num]").count() == 0

    find("#reset").click()
    find('[data-practice="151"]').click()
    assert find(".lab").count() == sum(151 in lab["ids"] for lab in catalog["labs"])
    find("[data-view=practice]").click()
    assert find(".lab").count() == len(catalog["labs"])
    find("#search").fill("015")
    assert find(".lab").count() == 1
    find(".related").first.click()
    arrived(151)
    frame = reader.frame_locator("iframe")
    frame.locator('a[href="#topic-152"]').first.click()
    arrived(152)
    reader.go_back()
    arrived(151)
    find("#library").click()
    find("[data-view=planned]").click()
    assert find("article").count() == sum(len(group["items"]) for group in catalog["plans"])
    assert find("article button").count() == 0
    find("#reset").click()
    for width in (320, 768, 1240):
        reader.set_viewport_size({"width": width, "height": 820})
        assert reader.evaluate("document.documentElement.scrollWidth <= innerWidth"), width
    for number in topics:
        reader.evaluate("id => routeTo(id)", int(number))
        arrived(number)
    print(f"Reached all {len(topics)} topic anchors.")
    reader.set_viewport_size({"width": 375, "height": 820})
    for origin, target, menu in [(1, 4, "#jump"), (118, 124, "#decisionNav")]:
        reader.evaluate("id => routeTo(id)", origin)
        arrived(origin)
        frame.locator(menu).select_option(f"#topic-{target:02}")
        arrived(target)
        reader.go_back()
        arrived(origin)
        assert frame.locator(menu).input_value() == f"#topic-{origin:02}"

    reader.evaluate("routeTo(36)")
    arrived(36)
    zoom = frame.locator(".zoom-toggle").first
    zoom.press("Enter")
    pane = frame.locator(".diagram-scroll").first
    assert pane.evaluate("p => p.scrollWidth > p.clientWidth")
    zoom.press("Space")
    assert pane.evaluate("p => p.scrollWidth === p.clientWidth")

    # Simulate closing a new page before its frame has signalled readiness.
    reader.evaluate("""() => {
        location.hash = '#lesson-9';
        fromHash();
        location.hash = '#topics';
        fromHash();
    }""")
    reader.wait_for_function("loaded && !active")
    reader.evaluate("routeTo(9)")
    arrived(9)
    reader.evaluate("routeTo(150)")
    arrived(150)
    frame.locator("#response").fill("Wait for confirmation.")
    frame.locator("#next").click()
    frame.locator("#back").click()
    assert frame.locator("#response").input_value() == "Wait for confirmation."
    frame.locator("#response").press("Escape")
    find("#reader").wait_for(state="hidden")
    assert not errors, errors
    assert not network, network
    context.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        chrome = pw.chromium.launch(executable_path=shutil.which("chromium"))
        run(chrome)
        chrome.close()
    print("Reader routes, bookmarks, filters, history and offline navigation passed.")
