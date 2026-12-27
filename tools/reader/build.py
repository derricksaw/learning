"""Build the offline learning path. Run with --check to detect stale output."""

import argparse
import base64
from copy import deepcopy
from functools import lru_cache
import hashlib
import json
import mimetypes
import posixpath
from pathlib import Path
import re
import subprocess
import sys
import tempfile
from urllib.parse import unquote, urlsplit

from lxml import etree, html

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
BOOK = ROOT / "learning-path.html"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def source(name):
    path = (ROOT / name).resolve()
    require(path.is_relative_to(ROOT) and path.is_file(), f"Missing repository file: {name}")
    return path


@lru_cache(maxsize=None)
def document(name):
    path = source(name)
    if path.suffix == ".html":
        return html.document_fromstring(path.read_text(encoding="utf-8"))
    markup = subprocess.check_output(
        ["pandoc", "--from=gfm", "--to=html5", "--wrap=none", str(path)], encoding="utf-8"
    )
    return html.fragment_fromstring(markup, create_parent="div")


def text(element):
    require(element is not None, "Missing text in a path table or diagram")
    return element.text_content().strip()


def first_link(cell):
    links = cell.xpath('.//a/@href')
    require(links, f"Missing link for {text(cell)}")
    return links[0]


def check_links(name):
    for href in set(document(name).xpath(".//a/@href")):
        url = urlsplit(href)
        if url.scheme in ("http", "https", "mailto", "data"):
            continue
        require(not url.netloc and not url.scheme, f"{name}: unsupported link {href}")
        relative = Path(name).parent / unquote(url.path) if url.path else Path(name)
        if (ROOT / relative).resolve() == BOOK and not url.fragment:
            continue  # The output can be absent on the first build.
        target = source(relative)
        if url.fragment and target.suffix in (".md", ".html"):
            doc = document(target.relative_to(ROOT).as_posix())
            matches = doc.xpath('//*[@id=$key]', key=unquote(url.fragment))
            require(len(matches) == 1, f"{name}: missing or ambiguous fragment {href}")


def catalog():
    path = document("learning-path.md")

    def heading(key):
        matches = path.xpath('./h2[@id=$key]', key=key)
        require(len(matches) == 1, f"Missing section {key} in learning-path.md")
        return matches[0]

    def rows(key):
        table = heading(key).getnext()
        while table is not None and table.tag == "p":
            table = table.getnext()
        require(table is not None and table.tag == "table", f"Expected a table after {key}")
        return table.xpath("./tbody/tr")

    topics, areas, routes, labs, plans = {}, [], [], [], []
    for pair in rows("browse-by-subject"):
        for label, span in ((pair[0], pair[1]), (pair[2], pair[3])):
            if not text(label):
                continue
            key = first_link(label).removeprefix("#")
            ids = []
            for number, title, goal in rows(key):
                n = int(text(number))
                link = first_link(title)
                require(n not in topics and text(number) == f"{n:02}", f"Invalid or repeated topic {n}")
                require("#" in link and text(goal), f"Topic {n} needs a section and description")
                section = link.split("#", 1)[1]
                require(text(title) and section and (not section.startswith("topic-") or section == f"topic-{n:02}"),
                        f"Check title and anchor for topic {n}")
                ids.append(n)
                topics[n] = dict(title=text(title), goal=text(goal), href=link)
            low, high = map(int, text(span).split("–"))
            require(ids and ids == list(range(low, high + 1)), f"Check the range for {key}")
            areas.append(dict(key=key, label=text(label), title=text(heading(key)), ids=ids))
    require(topics and list(topics) == list(range(1, len(topics) + 1)), "Check topic numbering")
    for field in ("title", "href"):
        require(len(set(t[field] for t in topics.values())) == len(topics), f"Duplicate topic {field}")

    def numbers(cell):
        ids = list(map(int, re.split(r"\s*[,→]\s*", text(cell))))
        require(len(set(ids)) == len(ids) and all(n in topics for n in ids), f"Check topic IDs {ids}")
        return ids

    for label, ids, result, change in rows("short-routes"):
        prompt = (change.text or "").strip()
        reply = change.find("details/p")
        require(text(label) and text(result) and prompt and reply is not None and text(reply),
                f"Incomplete route or missing follow-up response for {text(label)}")
        routes.append(dict(title=text(label), ids=numbers(ids), result=text(result),
                           change=prompt, reply=text(reply)))

    for link, ids, goal in rows("order-lab-practice"):
        number, title = text(link).split(" · ", 1)
        href = first_link(link)
        require(title and text(goal), f"Incomplete exercise {number}")
        require(Path(href).name.startswith(number + "-"), f"Check exercise {number} target")
        labs.append(dict(id=number, title=title, href=href, ids=numbers(ids), goal=text(goal)))
    index = document("practice/order-service/requirements/README.md")
    expected = [(text(r[0]), "practice/order-service/requirements/" + first_link(r[1]))
                for r in index.xpath("./table[1]/tbody/tr")]
    require(labs and len({lab["id"] for lab in labs}) == len(labs) and
            sorted((lab["id"], lab["href"]) for lab in labs) == sorted(expected),
            "Practice map and requirements index differ")

    attach_practice(topics, labs)
    cards = json.loads(asset("recall.json"))
    require(set(cards) == {str(num) for num in topics}, "Check recall prompts against available topics")
    seen = set()
    for num, topic in topics.items():
        card = cards[str(num)]
        require(isinstance(card, list) and len(card) == 2 and all(
            isinstance(value, str) and value.strip() and len(value.encode("utf-16-le")) <= limit * 2
            for value, limit in zip(card, (240, 500))
        ), f"Check question and correction for topic {num}")
        cue = card[0].strip().casefold()
        require(cue not in seen, f"Repeated recall prompt for topic {num}")
        seen.add(cue)
        topic["recall"] = card
    next_id = len(topics) + 1
    outline = heading("planned-paths").xpath("following-sibling::ul[1]/li")
    for section in heading("planned-paths").itersiblings():
        if section.tag == "h2":
            break
        if section.tag != "h3":
            continue
        start = next_id
        items = []
        listing = section.getnext()
        while listing is not None and listing.tag == "p":
            listing = listing.getnext()
        require(listing is not None and listing.tag == "ul", f"Missing outline for {text(section)}")
        for item in listing.xpath("./li"):
            prefix = text(item.find("strong"))
            n, name = prefix.split(" · ", 1)
            require(int(n) == next_id, f"Expected planned topic {next_id}, found {n}")
            goal = text(item)[len(prefix):].strip()
            require(name and goal, f"Missing planned topic description {n}")
            items.append(dict(id=next_id, title=name.rstrip("."), goal=goal))
            next_id += 1
        require(items and len(plans) < len(outline) and
                text(outline[len(plans)]) == f"{text(section)} · {start}–{next_id - 1}",
                f"Check planned topic range for {text(section)}")
        plans.append(dict(title=text(section), items=items))
    require(len(plans) == len(outline), "Check planned paths index")
    return dict(areas=areas, topics=topics, routes=routes, labs=labs, plans=plans)


def attach_practice(topics, labs):
    """Use only the public prompts. Never bundle a learner's source or filled-in worksheet."""
    app = "practice/order-service/"
    entries = json.loads(source(app + "frontend/src/practice.json").read_text(encoding="utf-8"))
    starts = {entry["id"]: entry for entry in entries}
    require(len(starts) == len(entries) and set(starts) == {lab["id"] for lab in labs},
            "Exercise quick starts and practice map differ")
    for lab in labs:
        entry = starts[lab["id"]]
        require(entry["brief"] == Path(lab["href"]).name and entry["title"] == lab["title"],
                f"Wrong brief or title for exercise {lab['id']}")
        target = app + entry["target"]
        require(source(target).is_relative_to(ROOT / app), f"Invalid starter target: {target}")
        lab["target"] = target
        for key in ("before", "task", "check"):
            require(entry[key].strip(), f"Missing {key} for exercise {lab['id']}")
            lab[key] = entry[key]

    # Standalone HTML can be downloaded without the checkout. Markdown stays repository-relative.
    for num, topic in topics.items():
        path, anchor = topic["href"].split("#")
        section = document(path).xpath("//*[@id=$anchor]", anchor=anchor)
        require(len(section) == 1, f"Missing section for topic {num}")
        node = section[0]
        if path.endswith(".md"):
            if node.tag == "a":
                node = node.getparent() if node.getparent().tag == "p" else node
                node = node.getnext()
            links = node.xpath("following-sibling::p[1][strong[1]='Order Lab']//a")
            prefix = "../"
        else:
            links = node.xpath(".//div[@class='order-lab' and @data-topic=$num]//a", num=str(num))
            prefix = "https://github.com/derricksaw/learning/blob/master/"
        expected = [(lab["id"], prefix + lab["href"]) for lab in labs if num in lab["ids"]]
        actual = [(text(link).split()[0], link.get("href")) for link in links]
        require(actual == expected, f"{path}#{anchor}: update the in-note links to match {expected}")
        if path.endswith(".md") and links:
            # Give the embedded Markdown the same click and scroll semantics as HTML.
            row = links[0].getparent()
            row.set("class", "order-lab")
            row.set("data-topic", str(num))


def embed(path):
    mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    data = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{data}"


def digest(text):
    return hashlib.sha256(text.encode()).hexdigest()


def previous_diagrams():
    """Keep the SVGs in one place. Reuse only intact images paired with unchanged source."""
    if not BOOK.exists():
        return {}
    markup = BOOK.read_text(encoding="utf-8")
    match = re.search(r'<script id="pages" type="application/json">(.*?)</script>', markup, re.S)
    if not match:
        return {}
    result = {}
    for name, body in json.loads(match[1]).items():
        if not name.endswith(".md"):
            continue
        for fig in html.document_fromstring(body).xpath("//figure[@data-diagram]"):
            code = text(fig.find(".//pre"))
            image = fig.find(".//img").get("src")
            if image.startswith("data:image/svg+xml;base64,") and digest(code + image) == fig.get("data-diagram"):
                result[code] = image
    return result


def diagrams(notes, mermaid_js):
    codes = sorted({text(c) for name in notes if name.endswith(".md")
                    for c in document(name).xpath('.//pre[contains(@class,"mermaid")]')})
    if not mermaid_js:
        cached = previous_diagrams()
        missing = [c for c in codes if c not in cached]
        require(not missing, f"{len(missing)} uncached diagrams. Rebuild with --mermaid-js (see tools/reader/README.md).")
        return cached
    from render import render
    return render(codes, mermaid_js)


def companion_for(name):
    if not name.endswith(".md"):
        return None
    note = Path(name)
    relative = f"assets/{note.stem}/walkthrough.html"
    links = document(name).xpath('.//a[@href=$url]', url=relative)
    if not links:
        return None
    require(len(links) == 1 and links[0].getparent().tag == "p", f"Check walkthrough link in {name}")
    return (note.parent / relative).as_posix()


def visual_edition(name, companion, topics, originals):
    """The standalone lesson owns the entire reading experience. Keep the source as a download."""
    doc = document(name)
    check_links(companion)
    page = deepcopy(document(companion))
    require(not page.xpath('//script[@src] | //link[@rel="stylesheet"] | //img[not(starts-with(@src,"data:"))]'),
            f"External asset in {companion}")
    # A standalone companion links to its neighbours under assets/. Reader routes use note paths.
    for link in page.xpath('.//a[@href]'):
        url = urlsplit(link.get("href"))
        if url.scheme or not url.path:
            continue
        target = (Path(companion).parent / unquote(url.path)).as_posix()
        key = posixpath.normpath(target)
        path = posixpath.relpath(originals.get(key, key), Path(name).parent)
        link.set("href", url._replace(path=path).geturl())
    expected = {str(n): topic["href"].split("#")[1] for n, topic in topics.items()
                if topic["href"].split("#")[0] == name}
    sections = page.xpath('//body/section')
    if expected:
        require(sorted(expected) == sorted(section.get("data-lesson", "") for section in sections),
                f"Match visual sections to topics in {name}")
    else:
        require(len(sections) == 1 and not sections[0].get("data-lesson"),
                f"Use a single unnumbered section for {name}")
    for section in sections:
        number = section.get("data-lesson")
        if number is None:
            continue
        section.set("id", expected[number])
        lead = section.find('.//p')
        heading = section.find('.//h2')
        require(lead is not None and heading is not None, f"Missing introduction to {number}")
        # Keep old /reference-N bookmarks on the correct topic.
        if not page.xpath('//*[@id=$key]', key="reference-" + number):
            heading.addprevious(html.Element("a", id="reference-" + number))
        # A link to a subsection in another topic must also move its practice and recall controls.
        topics[int(number)]["sections"] = section.xpath('.//*[@id and not(ancestor::svg)]/@id')
        if heading.get("id"):
            for link in page.xpath('.//a[@href=$target]', target="#" + heading.get("id")):
                link.set("href", "#" + expected[number])
        rows = doc.xpath('.//*[@class="order-lab" and @data-topic=$n]', n=number)
        if rows:
            lead.addnext(deepcopy(rows[0]))
    style = html.Element("style")
    style.text = asset("edition.css")
    page.find("head").append(style)
    files = html.Element("details", {"class": "lesson-files"})
    title = html.Element("summary")
    title.text = "Download source files"
    files.append(title)
    linked = doc.xpath('.//a/@href | .//img/@src')
    assets = [Path(name).parent / url for url in linked
              if url.endswith((".svg", ".drawio")) and not urlsplit(url).scheme]
    for path in dict.fromkeys([Path(name), *assets]):
        link = html.Element("a", href=embed(source(path)), download=path.name)
        link.text = path.name
        files.append(link)
    sections[-1].addnext(files)
    ids = page.xpath('//@id')
    require(len(ids) == len(set(ids)), f"Duplicate reader ID in {companion}")
    return html.tostring(page, encoding="unicode", doctype="<!doctype html>")


def check_edition_links(pages):
    """Cross-lesson links must resolve in the actual edition, even when a .md file has a visual edition."""
    documents = {name: html.document_fromstring(page) for name, page in pages.items()}
    anchors = {name: set(page.xpath('//@id')) for name, page in documents.items()}
    for name, page in documents.items():
        for href in page.xpath('.//a[not(@download)]/@href'):
            url = urlsplit(href)
            if url.scheme or not url.fragment or href == "#top":
                continue
            target = (ROOT / name).parent / unquote(url.path) if url.path else ROOT / name
            key = target.resolve().relative_to(ROOT).as_posix()
            if key in anchors:
                require(unquote(url.fragment) in anchors[key], f"{name}: missing reader destination {href}")


def markdown(name, images):
    doc = deepcopy(document(name))
    for code in doc.xpath('.//pre[contains(@class,"mermaid")]'):
        snippet = text(code)
        # Mermaid can serialize HTML line breaks inside foreignObject as <br>.
        # A standalone SVG image is XML, including when restored from the cache.
        prefix, payload = images[snippet].split(",", 1)
        svg = base64.b64decode(payload).replace(b"<br>", b"<br/>")
        etree.fromstring(svg)
        image = prefix + "," + base64.b64encode(svg).decode("ascii")
        figure = html.Element("figure")
        figure.set("data-diagram", digest(snippet + image))
        labels = code.xpath("preceding::*[self::h2 or self::h3 or self::h4][1]")
        alt = (text(labels[0]) if labels else "Diagram") + ". Expand for diagram source."
        button = html.Element("button", {"class": "zoom-toggle", "aria-pressed": "false"})
        button.text = "Enlarge diagram"
        figure.append(button)
        pane = html.Element("div", {"class": "diagram-scroll", "tabindex": "0",
                                    "role": "region", "aria-label": "Scrollable diagram"})
        pane.append(html.Element("img", src=image, alt=alt))
        figure.append(pane)
        details = html.Element("details")
        summary = html.Element("summary")
        summary.text = "Diagram source"
        details.append(summary)
        code.getparent().replace(code, figure)
        details.append(code)
        figure.append(details)
    for img in doc.xpath('.//img[@src]'):
        if not img.get("src").startswith("data:"):
            img.set("src", embed(source(Path(name).parent / img.get("src"))))
    for link in doc.xpath(".//a[@href]"):
        if link.get("href").endswith((".drawio", ".svg")):
            target = source(Path(name).parent / link.get("href"))
            link.set("download", target.name)
            link.set("href", embed(target))
    return ("""<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Learning notes</title>
<style>""" + asset("markdown.css") + "</style></head><body>"
            + '<article class="reference">' + html.tostring(doc, encoding="unicode")
            + "</article></body></html>")


def asset(name):
    return (HERE / name).read_text(encoding="utf-8")


def as_json(data):
    # Keep one source per line in the generated book. A lesson must never close the outer script.
    return json.dumps(data, ensure_ascii=False, indent=0).replace("<", r"\u003c")


def build(mermaid_js):
    data = catalog()
    names = sorted({v["href"].split("#")[0] for v in data["topics"].values()})
    readme = document("README.md")
    indexed = readme.xpath('./h2[@id="note-index"]/following-sibling::table[1]/tbody/tr/td[2]/a/@href')
    require(len(set(indexed)) == len(indexed), "Duplicate lesson in the README note index")
    for route in data["routes"]:
        steps = " → ".join(f"{n:02}" for n in route["ids"])
        require(any(text(row[1]) == route["title"] and text(row[2]) == steps
                    for row in readme.xpath("./table[1]/tbody/tr") if len(row) == 3),
                f"Update the README route for {route['title']}")
    for name in names:
        require(name in indexed, f"{name} missing from README note index")
    for name in indexed:
        if name.endswith(".html"):
            doc = document(name)
            ids = doc.xpath("//@id")
            require(len(ids) == len(set(ids)), f"Repeated HTML ID in {name}")
            require(not doc.xpath('//script[@src] | //link[@rel="stylesheet"] | //img[@src and not(starts-with(@src,"data:"))]'),
                    f"{name} depends on an external asset")
    for name in ["learning-path.md", "README.md", "tools/reader/README.md", *indexed]:
        check_links(name)

    guides = html.document_fromstring(asset("reader.html")).xpath('//*[@id="references"]/a/@data-file')
    require(len(guides) == len(set(guides)) and set(guides) <= set(indexed) - set(names),
            "Reference guides must be distinct, indexed notes outside the numbered path")
    editions = {name: companion_for(name) for name in names + guides}
    originals = {companion: name for name, companion in editions.items() if companion}
    plain = [name for name, companion in editions.items() if name.endswith(".md") and not companion]
    images = diagrams(plain, mermaid_js) if plain else {}
    pages = {}
    for name, companion in editions.items():
        if companion:
            pages[name] = visual_edition(name, companion, data["topics"], originals)
        elif name in plain:
            pages[name] = markdown(name, images)
        else:
            pages[name] = source(name).read_text(encoding="utf-8")
    check_edition_links(pages)
    print(f"{len(data['topics'])} topics in {len(names)} lessons, {len(guides)} guides, {len(data['labs'])} exercises, "
          f"{sum(len(p['items']) for p in data['plans'])} proposals")
    parts = {"style": asset("reader.css"), "code": asset("reader.js"), "progress": asset("progress.js"),
             "recall": asset("recall.js"), "catalog": as_json(data), "pages": as_json(pages)}
    template = asset("reader.html")
    require(sorted(re.findall(r"@@(\w+)@@", template)) == sorted(parts), "Check reader template markers")
    return re.sub(r"@@(\w+)@@", lambda match: parts[match[1]], template)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--check", action="store_true", help="fail if the committed edition needs a rebuild")
    mode.add_argument("--mermaid-js", type=Path, help="render all diagrams with a local mermaid.min.js")
    args = parser.parse_args()
    content = build(args.mermaid_js).encode()
    if BOOK.exists() and content == BOOK.read_bytes():
        return
    if args.check:
        sys.exit("Stale learning-path.html. Run python3 tools/reader/build.py")
    with tempfile.NamedTemporaryFile(dir=BOOK.parent, delete=False) as output:
        temporary = Path(output.name)
    try:
        temporary.write_bytes(content)
        temporary.chmod(0o644)
        temporary.replace(BOOK)
    finally:
        temporary.unlink(missing_ok=True)


if __name__ == "__main__":
    try:
        main()
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        sys.exit(str(error))
