"""Exercise the generated file in a headless browser with outbound requests blocked."""

import json
import shutil
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

BOOK = Path(__file__).resolve().parents[2] / "learning-path.html"


def check_progress(new_context, home, catalog):
    topic = '[data-track="topic:9"]'
    exercise = '[data-track="exercise:015"]'

    def totals(page, topics, exercises):
        expect(page.locator("#progress-topics")).to_contain_text(
            f"{topics} / {len(catalog['topics'])}"
        )
        expect(page.locator("#progress-exercises")).to_contain_text(
            f"{exercises} / {len(catalog['labs'])}"
        )

    def check_backup(page):
        totals(page, 1, 0)
        expect(page.locator(topic)).to_have_value("done")
        expect(page.locator(exercise)).to_have_value("review")

    with new_context() as context:
        reader = context.new_page()
        reader.goto(home)
        find = reader.locator
        expect(find(topic)).to_have_value("new")
        find('[data-num="9"] .go').click()
        toolbar = find("#topic-progress")
        expect(toolbar).to_be_visible()
        expect(toolbar).to_have_value("new")
        find("#save").click()
        expect(find("#save")).to_have_attribute("aria-pressed", "true")
        expect(toolbar).to_have_value("new")

        other = context.new_page()
        other.goto(home)
        card = other.locator(topic)
        expect(card).to_have_value("new")
        toolbar.select_option("learning")
        expect(card).to_have_value("learning")
        reader.reload()
        expect(toolbar).to_have_value("learning")
        card.select_option("done")
        expect(toolbar).to_have_value("done")
        other.close()

        find("#library").click()
        find("[data-view=practice]").click()
        expect(find(exercise)).to_have_value("new")
        find(exercise).select_option("review")
        find("[data-view=progress]").click()
        status = find("#progress-filter")
        expect(status).to_have_value("all")
        check_backup(reader)
        for value, shown, hidden in [("done", topic, exercise), ("review", exercise, topic)]:
            status.select_option(value)
            expect(find(shown)).to_be_visible()
            expect(find(hidden)).to_be_hidden()
        status.select_option("learning")
        expect(find("[data-track]:visible")).to_have_count(0)
        status.select_option("new")
        # Exercise 015 and topic 15 must never share an entry.
        expect(find('[data-track="topic:15"]')).to_be_visible()
        expect(find(topic)).to_be_hidden()
        expect(find(exercise)).to_be_hidden()
        status.select_option("all")
        with reader.expect_download() as download:
            find("#export-progress").click()
        backup = download.value.path().read_bytes()
        document = json.loads(backup)
        assert {item["key"]: item["status"] for item in document["entries"]} == {
            "topic:9": "done", "exercise:015": "review",
        }
        # A newer valid entry followed by an invalid one must not be partly applied.
        first, last = document["entries"]
        first.update(status="learning", changedAt=first["changedAt"] + 1)
        last["status"] = "invalid"
        invalid = json.dumps(document).encode()

    # Use the public file controls in a different storage partition.
    with new_context() as context:
        restored = context.new_page()
        restored.goto(home)
        find = restored.locator
        find("[data-view=progress]").click()
        totals(restored, 0, 0)
        for data, message in [(backup, "Imported"), (invalid, "Could not")]:
            find("#import-progress").set_input_files(
                {"name": "progress.json", "mimeType": "application/json", "buffer": data}
            )
            expect(find("#backup-result")).to_contain_text(message)
            check_backup(restored)
            restored.reload()
            find("[data-view=progress]").click()
            check_backup(restored)
        find(exercise).select_option("done")
        totals(restored, 1, 1)
        # An older backup cannot undo a more recent decision, including a reset.
        find(topic).select_option("new")
        find("#import-progress").set_input_files(
            {"name": "progress.json", "mimeType": "application/json", "buffer": backup}
        )
        expect(find("#backup-result")).to_contain_text("Imported 0")
        totals(restored, 0, 1)
        expect(find(topic)).to_have_value("new")
        expect(find(exercise)).to_have_value("done")

    with new_context() as context:
        # Some browsers block local storage for files opened directly from disk.
        context.add_init_script("""Object.defineProperty(window, 'localStorage', {
            get() { throw new Error('Unavailable') }
        })""")
        page = context.new_page()
        page.set_viewport_size({"width": 320, "height": 800})
        page.goto(home)
        find = page.locator
        expect(find("#temporary")).to_be_visible()
        find(topic).select_option("done")
        find('[data-track="topic:13"]').select_option("learning")
        expect(find("#resume")).to_contain_text("Continue 13")
        find("#resume").click()
        expect(find("#topic-progress")).to_have_value("learning")
        expect(find("#topic-progress option:checked")).to_contain_text("13")
        assert find("#toolbar").evaluate("bar => bar.scrollWidth <= innerWidth")
        find("#library").click()
        find("#progress-filter").select_option("learning")
        find("#subject").select_option("system-diagrams-and-visual-expression")
        find("#subject").select_option("")
        expect(find("#progress-filter")).to_have_value("learning")
        expect(find("[data-track]")).to_have_count(1)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        find('[data-route="1"]').click()
        expect(find("#guide button")).to_contain_text("Continue at 13")
        find("#guide button").click()
        expect(find("#trail")).to_contain_text("13 ·")


def check_recall(new_context, home, catalog):
    with new_context() as context:
        page = context.new_page()
        page.goto(home + "#lesson-4")
        find = page.locator
        for width in (320, 390, 760, 1280):
            page.set_viewport_size({"width": width, "height": 830})
            assert find("#toolbar").evaluate("bar => bar.scrollWidth <= innerWidth")
            find("#lesson-recall").click()
            expect(find("#card-question")).to_have_text(catalog["topics"]["4"]["recall"][0])
            expect(find("#card-answer")).to_be_empty()
            find("#practice-command summary").click()
            expect(find("#command-text")).to_have_value("$interview path 04")
            find("#practice-mode").select_option("draw")
            expect(find("#command-text")).to_have_value("$draw path 04")
            find("#practice-command summary").click()
            find("#scratch summary").click()
            find("#card-attempt").fill("Scratch response")
            find("#reveal-card").press("Enter")
            expect(find("#card-answer")).to_have_text(catalog["topics"]["4"]["recall"][1])
            assert find("#recall").evaluate("box => box.scrollWidth <= box.clientWidth")
            page.keyboard.press("Escape")
            expect(find("#recall")).not_to_be_visible()
            expect(find("#reader")).to_be_visible()
            expect(find("#card-attempt")).to_have_value("")
        find("#lesson-recall").click()
        find("#edit-card").click()
        find("#card-cue").fill("What changes?")
        find("#card-correction").fill("Keep <b>both</b> IDs.")
        find("#edit-level").select_option("reconstructed")
        find("#card-form button[type=submit]").click()
        expect(find("#card-question")).to_have_text("What changes?")
        find("#close-card").click()
        find("#lesson-practice").click()
        find("#task-recall").click()
        find("#reveal-card").click()
        find("#card-good").click()
        find("#close-card").click()
        expect(find("#task-status")).to_have_value("new")
        find("#close-task").click()
        expect(find("#topic-progress")).to_have_value("new")
        find("#library").click()
        page.reload()
        expect(find("#due-now")).to_contain_text("1 due")
        find("#due-now").click()
        expect(find("#card-question")).to_have_text("What changes?")
        find("#reveal-card").click()
        expect(find("#card-answer")).to_have_text("Keep <b>both</b> IDs.")
        expect(find("#card-level")).to_have_value("reconstructed")
        find("#card-again").click()
        expect(find("#card-schedule")).to_contain_text("1 miss")
        find("#card-next").click()
        find("[data-view=progress]").click()
        expect(find("#queue-title")).to_have_text("All caught up")
        find("#card-list summary").click()
        expect(find("#upcoming button")).to_have_count(2)
        with page.expect_download() as saved:
            find("#export-progress").click()
        data = json.loads(saved.value.path().read_bytes())
        assert data["version"] == 2 and len(data["recalls"]) == 2 and not data["entries"]
        assert "Scratch response" not in str(data)
        find('#upcoming [data-recall="topic:4"]').click()
        find("#edit-card").click()
        find("#remove-card").click()
        find("#remove-card").click()
        expect(find("#upcoming button")).to_have_count(1)
        print("Recall, custom corrections, ratings, scheduling and removal passed.")


def check_exercises(reader, catalog, arrived):
    find = reader.locator
    frame = reader.frame_locator("iframe")
    modal = find("#task")
    seen = set()
    for lab in catalog["labs"]:
        n = lab["ids"][0]
        reader.evaluate("id => routeTo(id)", n)
        arrived(n)
        row = frame.locator(f'.order-lab[data-topic="{n}"]')
        link = row.locator(f'a[href$="/{lab["href"]}"]')
        link.press("Enter")
        expect(modal).to_be_visible()
        expect(find("#task-title")).to_have_text(lab["title"])
        for selector, key in (("#task-brief", "href"), ("#task-source", "target")):
            assert find(selector).get_attribute("href").endswith("/" + lab[key])
        expect(find("#task-check")).to_be_hidden()
        find("#task-review summary").click()
        expect(find("#task-check")).to_have_text(lab["check"])
        assert modal.evaluate("d => d.scrollWidth <= d.clientWidth")
        reader.keyboard.press("Escape")
        expect(modal).to_be_hidden()
        expect(find("#reader")).to_be_visible()
        seen.add(lab["id"])

    # An inline link in a later section must use that section, even before a toolbar jump.
    reader.evaluate("routeTo(161)")
    arrived(161)
    frame.locator('.order-lab[data-topic="162"] a').first.click()
    expect(find("#task-title")).to_have_text(
        next(l["title"] for l in catalog["labs"] if 162 in l["ids"])
    )
    pos = frame.locator("body").evaluate("() => scrollY")
    find("#close-task").click()
    assert frame.locator("body").evaluate("() => scrollY") == pos
    reader.evaluate("routeTo(55)")
    arrived(55)
    find("#lesson-practice").click()
    choices = [l for l in catalog["labs"] if 55 in l["ids"]]
    expect(find("#choose-task option")).to_have_count(len(choices))
    selected = choices[-1]
    find("#choose-task").select_option(selected["id"])
    expect(find("#task-title")).to_have_text(selected["title"])
    find("#task-status").select_option("review")
    find("#close-task").click()
    expect(find("#topic-progress")).to_have_value("new")
    find("#library").click()
    find("[data-view=practice]").click()
    find('[data-start="' + selected["id"] + '"]').click()
    expect(find("#task-status")).to_have_value("review")
    find("#close-task").click()
    find("[data-view=topics]").click()
    print(f"Opened {len(seen)} exercise prompts in place and verified separate exercise progress.")


def run(browser):
    errors, network = [], []
    home = "https://reader.invalid/"

    def serve(route):
        if route.request.url == home:
            route.fulfill(path=BOOK, content_type="text/html")
        else:
            network.append(route.request.url)
            route.abort()

    def new_context():
        context = browser.new_context(viewport={"width": 1280, "height": 900})
        context.set_default_timeout(12000)
        context.on("page", lambda page: page.on("pageerror", lambda error: errors.append(str(error))))
        context.route("**/*", serve)
        return context

    context = new_context()
    reader = context.new_page()
    reader.goto(home)
    find = reader.locator
    catalog = json.loads(find("#catalog").text_content())
    topics = catalog["topics"]
    check_progress(new_context, home, catalog)
    check_recall(new_context, home, catalog)

    def arrived(n):
        section = topics[str(n)]["href"].split("#")[1]
        reader.wait_for_function(
            "key => document.querySelector('iframe').dataset.section === key", arg=section,
            polling=40
        )
        assert find("#trail").inner_text().endswith(topics[str(n)]["title"])

    assert find("[data-num]").count() == len(topics)
    if len(catalog["routes"]) > 3:
        assert find("#routes button:visible").count() == 3
        find("#more-routes").press("Enter")
        assert find("#routes button:visible").count() == len(catalog["routes"])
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
        find("#later").click()
        arrived(route["ids"][-1])
        find("#library").click()
        expect(find("#challenge > p").first).to_be_visible()
        expect(find("#challenge details p")).to_be_hidden()
        find("#challenge details summary").press("Enter")
        expect(find("#challenge details p")).to_have_text(route["reply"])

    if len(catalog["routes"]) > 3:
        find("#more-routes").click()
        assert find("#routes button:visible").count() == 3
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
    # The references are reachable without assigning them numbered progress records.
    find("#references summary").press("Enter")
    guides = find("#references a[data-file]")
    assert guides.count() == 6
    for link in guides.all():
        link.press("Enter")
        reader.wait_for_function(
            "file => currentFile === file && document.querySelector('iframe').dataset.section === ''",
            arg=link.get_attribute("data-file"),
        )
        assert find("#lesson-recall").is_hidden() and find("#topic-progress").is_hidden()
        assert find("#trail").inner_text() == link.inner_text()
        assert frame.locator("svg").count() and frame.locator("button").count()
        assert frame.locator("article.reference").count() == 0
        find("#library").press("Enter")
        expect(find("#reader")).to_be_hidden()
    find("#references summary").press("Enter")
    checked_images = set()
    for number in topics:
        reader.evaluate("id => routeTo(id)", int(number))
        arrived(number)
        lesson = topics[number]["href"].split("#")[0]
        if lesson.endswith(".md"):
            intro = frame.locator('section[data-lesson="' + number + '"]')
            assert intro.get_attribute("id") == topics[number]["href"].split("#")[1]
            assert intro.locator("svg").count() and intro.locator("button").count(), lesson
            assert frame.locator(".read-reference,article.reference").count() == 0
            assert frame.locator('a[download$=".md"]').count() == 1
            assert find("#topic-progress").is_visible()
        if lesson not in checked_images:
            broken = frame.locator("img").evaluate_all("""async images => {
                await Promise.allSettled(images.map(image => image.decode()))
                return images.filter(image => !image.naturalWidth).map(image => image.alt)
            }""")
            assert not broken, (lesson, broken)
            checked_images.add(lesson)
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

    check_exercises(reader, catalog, arrived)
    # Links between sections of the same file must switch topic context too.
    reader.evaluate("routeTo(36)")
    arrived(36)
    frame.locator('a[href="#topic-37"]').first.click()
    arrived(37)
    reader.evaluate("routeTo(65)")
    arrived(65)
    frame.locator('a[href="#investigation-workflow"]').first.click()
    reader.wait_for_function("active === 93 && frame.dataset.section === 'investigation-workflow'")
    assert find("#trail").inner_text().endswith(topics["93"]["title"])

    reader.evaluate("routeTo(72)")
    arrived(72)
    frame.locator('a[href$="workflows.md#safe-result-handling"]').click()
    reader.wait_for_function("active === 73 && frame.dataset.section === 'safe-result-handling'")
    frame.locator('a[href$="operations.md#guide-78"]').evaluate("link => link.closest('details').open = true")
    frame.locator('a[href$="operations.md#guide-78"]').click()
    reader.wait_for_function("active === 78 && frame.dataset.section === 'guide-78'")

    # Exercise the visual lesson in its real phone frame and preserve its state across jumps.
    reader.evaluate("routeTo(56)")
    arrived(56)
    expect(frame.locator("#writer")).to_have_attribute("aria-label", "Bank’s code, Uncommitted. Alice RM400, Bob RM200, total RM600.")
    expect(frame.locator("#observer")).to_contain_text("RM700")
    frame.get_by_role("button", name="Split commits").press("Enter")
    expect(frame.locator("#observer")).to_contain_text("RM600")
    frame.get_by_role("button", name="Roll back").press("Space")
    expect(frame.locator("#observer")).to_contain_text("RM700")
    frame.locator('nav a[href="#5-choose-a-concurrency-tool"]').click()
    reader.wait_for_function("frame.dataset.section === '5-choose-a-concurrency-tool'")
    frame.get_by_role("button", name="Guard the update").press("Enter")
    expect(frame.locator("#timeline")).to_contain_text("0 rows")
    expect(frame.locator("#inventory")).to_contain_text("1 + 2 = 3")
    frame.get_by_role("button", name="Serializable").press("Space")
    expect(frame.locator("#timeline")).to_contain_text("40001")
    reader.go_back()
    arrived(56)
    expect(frame.get_by_role("button", name="Roll back")).to_have_attribute("aria-pressed", "true")
    assert frame.locator("body").evaluate("b => b.scrollWidth <= b.ownerDocument.documentElement.clientWidth")
    frame.locator("details.lesson-files summary").press("Enter")
    lesson = BOOK.parent / topics["56"]["href"].split("#")[0]
    for path in (lesson, lesson.parent / "assets" / lesson.stem / "transaction-atomicity.svg"):
        with reader.expect_download() as pending:
            frame.locator(f'a[download="{path.name}"]').click()
        download = pending.value
        assert download.suggested_filename == path.name
        assert download.path().read_bytes() == path.read_bytes()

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
    find("#lesson-practice").click()
    find("#close-task").click()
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
    print("Reader routes, bookmarks, progress, backup, filters, history and offline navigation passed.")
