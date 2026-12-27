"""Check offline HTML lessons and standalone SVG drawings without running scripts."""

import argparse
import math
import re
import xml.etree.ElementTree as ET
from collections import Counter
from functools import lru_cache
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


def valid_viewbox(value):
    try:
        box = [float(n) for n in re.split(r"\s*,\s*|\s+", value.strip())]
    except ValueError:
        return False
    return len(box) == 4 and all(map(math.isfinite, box)) and box[2] > 0 and box[3] > 0


class Lesson(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags = Counter()
        self.ids = Counter()
        self.links = []
        self.problems = []
        self.in_style = False
        self.viewport = False

    def check_css(self, css):
        if re.search(r"@import\b", css, re.I):
            self.problems.append("Inline imported CSS")
        for url in re.findall(r"""url\(\s*['"]?([^'")]+)""", css, re.I):
            self.check_asset(url.strip())

    def check_asset(self, url):
        if url.startswith("#"):
            self.links.append(url)
        elif not url.lower().startswith("data:"):
            self.problems.append(f"Embed external asset {url[:100]}")

    def handle_starttag(self, tag, attrs):
        self.tags[tag] += 1
        fields = {k: v or "" for k, v in attrs}
        if "id" in fields:
            self.ids[fields["id"]] += 1
        if tag == "meta" and fields.get("name", "").lower() == "viewport":
            self.viewport = "device-width" in fields.get("content", "")
        if tag == "style":
            self.in_style = True
        for key in ("style", "fill", "stroke", "filter", "clip-path", "mask",
                    "marker", "marker-start", "marker-mid", "marker-end"):
            if key in fields:
                self.check_css(fields[key])
        if tag == "svg" and "viewbox" in fields and not valid_viewbox(fields["viewbox"]):
            self.problems.append(f"Invalid SVG viewBox {fields['viewbox']!r}")
        for key in ("src", "poster", "href", "xlink:href", "data"):
            if key not in fields or (key == "data" and tag != "object"):
                continue
            if tag in ("a", "area") and key in ("href", "xlink:href"):
                self.links.append(fields[key])
            elif tag != "link" or fields.get("rel") != "canonical":
                self.check_asset(fields[key])
        if "srcset" in fields:
            self.problems.append("Check srcset manually or embed one responsive image")

    def handle_data(self, data):
        if self.in_style:
            self.check_css(data)

    def handle_endtag(self, tag):
        if tag == "style":
            self.in_style = False

    def read_svg(self, path):
        # An SVG used as an image must parse as XML, including its namespace.
        root = ET.parse(path).getroot()
        if root.tag != "{http://www.w3.org/2000/svg}svg":
            self.problems.append("Expected an SVG root with xmlns='http://www.w3.org/2000/svg'")
        if "viewBox" not in root.attrib:
            self.problems.append("Missing SVG viewBox")
        for node in root.iter():
            tag = node.tag.split("}")[-1]
            fields = {k.split("}")[-1].lower(): v for k, v in node.items()}
            self.handle_starttag(tag, fields.items())
            if tag == "style" and node.text:
                self.check_css(node.text)
            if tag == "script" or any(k.startswith("on") for k in fields):
                self.problems.append("Keep standalone SVG free of scripts and event handlers")
            for key in ("aria-labelledby", "aria-describedby"):
                self.links.extend("#" + ref for ref in fields.get(key, "").split())


@lru_cache(maxsize=64)
def parse(path):
    page = Lesson()
    if path.suffix.lower() == ".svg":
        page.read_svg(path)
    else:
        page.feed(path.read_text(encoding="utf-8"))
        page.close()
    return page


def check(path):
    page = parse(path)
    errors = list(page.problems)
    if path.suffix.lower() != ".svg":
        for tag in ("title", "h1"):
            if not page.tags[tag]:
                errors.append(f"Missing <{tag}>")
        if not page.viewport:
            errors.append("Missing device-width viewport")
    for key, count in page.ids.items():
        if not key or count > 1:
            errors.append(f"Invalid or duplicate id {key!r}")
    for link in dict.fromkeys(page.links):
        target = urlsplit(link)
        if target.scheme in ("https", "http", "mailto", "tel", "data"):
            continue
        relative = Path(unquote(target.path))
        if target.scheme or target.netloc or relative.is_absolute():
            errors.append(f"Use a portable link for {link[:100]}")
            continue
        dest = (path.parent / relative).resolve() if target.path else path
        if not dest.exists():
            errors.append(f"Missing local target {link}")
        elif target.fragment and dest.suffix.lower() in (".html", ".htm", ".svg"):
            if unquote(target.fragment) not in parse(dest).ids:
                errors.append(f"Missing fragment {link}")
    return errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("files", type=Path, nargs="+")
    failed = False
    for path in parser.parse_args().files:
        try:
            errors = check(path.resolve())
        except (OSError, ValueError, ET.ParseError) as error:
            errors = [str(error)]
        for problem in errors:
            print(f"{path}: {problem}")
        if errors:
            failed = True
        else:
            print(f"{path}: static checks passed")
    return int(failed)


if __name__ == "__main__":
    raise SystemExit(main())
