# Maintain the offline reader

Open [learning-path.html](../../learning-path.html) directly in a browser with JavaScript enabled. Everything needed to read a numbered lesson is in the file. A link such as `#lesson-115` opens that topic. Bookmarks use browser storage when available. Local file storage policies vary, so moving or replacing a download can leave the old bookmarks behind.

## What to edit

- [learning-path.md](../../learning-path.md) owns the subjects, topics, short routes, exercise links and future outlines. The first link in each topic title identifies the source lesson and its section. Keep the IDs stable. Each route’s last cell holds a plain-text prompt and a sample response in `<details><summary>Compare a reply</summary><p>…</p></details>`. The reader reveals the response only on request.
- Edit the linked lesson for its content. HTML lessons include their own styles, scripts and diagrams. For a Markdown note with a visual edition, edit its linked HTML too. Only plain Markdown uses the fallback layout in [markdown.css](markdown.css).
- [reader.html](reader.html), [reader.css](reader.css) and [reader.js](reader.js) control browsing and navigation. Lessons run in a sandboxed frame. The parent handles history and bookmarks. No server is required.
- [recall.json](recall.json) holds one public question and worked answer for each available topic, keyed by unpadded ID. Use a concrete new case. Keep the question self-contained and the reasoning hidden until the learner reveals it. Check the example against its linked lesson. The builder verifies coverage, unique prompts and lengths of at most 240 and 500 characters respectively. For an exercise, [recall.js](recall.js) uses the existing setup, task and reasoning check.
- The practice map refers to the [requirements index](../../practice/order-service/requirements/README.md). Each mapped topic has a visible **Order Lab** row just below its heading or introduction. HTML links use the full GitHub URL so a separately downloaded note works. Markdown uses a relative link to the same brief. In the reader the links open an offline quick start in a dialog. The Practice button in the toolbar uses the numbered topic. A link further down the page follows the section containing the link.
- [practice.json](../../practice/order-service/frontend/src/practice.json) supplies short prompts, the starting file and checks shared with the application guide. Keep one row per exercise. The builder verifies its ID, title, brief and target against the map and checks every inline link. It never includes the contents of an implementation or a filled worksheet. GitHub links need a connection. Closing the dialog leaves the lesson frame in place.

### Connect another exercise

Add the requirement to the application index, the practice map and the quick starts. In each mapped HTML section, copy the adjacent lesson’s `div.order-lab` pattern. Use the integer topic number in `data-topic`. In Markdown, start the first paragraph after the heading with `**Order Lab**`. Use the three-digit exercise number first in each link label and keep links in practice map order. The first exercise is the default when opening Practice from the toolbar.

## Visual lessons and references

A Markdown note can link once, in a paragraph of its own, to a standalone lesson at `assets/<note-name>/walkthrough.html`. Each numbered topic gets a direct child of `body` such as `<section data-lesson="44">`. Give it an `h2`, an introductory paragraph and its own teaching content. Scope styles to the section and put the script after the sections. Keep it self-contained. Write the full lesson here, including the reasoning behind the example, a changed case, a failure or limit and a chance to try it independently. The builder uses this page throughout, places each numbered anchor on the matching section and inserts its Order Lab row after the opening paragraph. Leave the numbered IDs for the builder and preserve incoming subsection targets on the relevant content. The builder checks links against the finished reader. It adds a collapsed list of offline Markdown, SVG and draw.io downloads at the end. [edition.css](edition.css) styles these additions. The standalone title can be an `h1` in the first section.

The six unnumbered entries in `#references` in `reader.html` point to indexed files using `data-file`. Their links use stable fragments such as `#reference-sql`. The reader opens them without a topic number or progress controls. A Markdown reference has a single unnumbered walkthrough section. A visual edition owns its own inline diagrams. Mermaid blocks in the downloadable source need no browser render.

## Personal progress

[progress.js](progress.js) stores a status and update time for each item you mark. A single lesson may contain several topics. The number on the toolbar identifies which one you are updating. Use the topic links or the arrow buttons to change it. The latest item marked **In progress** or **Review** becomes the home screen shortcut. A short route resumes at its first unfinished topic.

Keep the topic and exercise IDs stable across editions. Topic `15` and exercise `015` have separate storage keys. Changing a status back to **Not started** records the reset so an earlier backup cannot undo it. Each browser keeps its own data. A warning appears if access to local storage fails. In that case, export before closing or refreshing.

Use **Progress → Export progress** to save a JSON file. **Import** checks the entire file before merging. It keeps the newer timestamp for each status and each recall card independently, skips IDs missing from this edition and leaves other entries in place. Browser clocks affect which record wins. Backups with recall history use version 2 and include personal cues, corrections, mastery and schedules. Earlier version 1 backups still import. Bookmarks, scratch answers and conversations are excluded. Keep backups private and outside the repository.

### Recall and mastery

The Recall button opens a question without saving anything. The learner can add a personal cue and correction, replacing the built-in pair for that item in their browser. Saving a new pair makes it due now. Editing only the mastery level preserves its due date. The levels are self-assessments from Explored through Understood, Reconstructed, Applied and Defended. They are independent of completion.

Rating a due card **I remembered** schedules a retry 1, 3, 7, 14 and then 30 days later. Early success leaves the schedule alone. **Try again tomorrow** records a miss and restarts the intervals. Each day is 24 hours from the rating. These are practice defaults. The reader shows due cards when opened and sends no alerts. Removing a card keeps only its deletion timestamp so an old backup cannot restore it.

Run `node tools/reader/progress.test.js` for storage, timing and backup tests. The browser smoke test also checks keyboard reveal, short-lived scratch answers, custom questions, rating, export and removal in an isolated browser.

## Rebuild and check

Run these commands from the repository root. The regular build needs Python 3.9 or later, the Python package `lxml` and the `pandoc` executable. The current edition was built with Python 3.12, lxml 6.1.1 and Pandoc 3.1.11.1. Other versions can produce different Markdown HTML.

```sh
python3 tools/reader/build.py
python3 tools/reader/build.py --check
```

The second command does not write files. It checks topic numbers, titles and anchors, internal links, the README index, short routes, exercise IDs and paths, planned ranges and the generated bytes. Fix errors in the named source file. Review the inputs before publishing because the book embeds entire lessons, including any local edits to them.

## Diagrams and browser checks

Only a plain Markdown lesson without a visual edition needs the Mermaid renderer. In that case the build reuses the embedded SVG for each unchanged Mermaid block after checking the source and image digest. For a missing book, a new diagram or an intentional rerender, use a local copy of `mermaid.min.js`. The renderer uses Mermaid 11.12.0, Python Playwright and Chromium. It blocks network requests. Font availability and browser versions can affect SVG geometry.

For example, with Pandoc, Python and npm installed, a temporary environment is enough for a full rebuild.

```sh
work=$(mktemp -d)
python3 -m venv "$work/venv"
. "$work/venv/bin/activate"
python -m pip install lxml==6.1.1 playwright==1.62.0
python -m playwright install chromium
npm install --prefix "$work" --ignore-scripts mermaid@11.12.0
python tools/reader/build.py --mermaid-js "$work/node_modules/mermaid/dist/mermaid.min.js"
python tools/reader/build.py --check
python tools/reader/smoke.py
```

[smoke.py](smoke.py) needs only Python Playwright and Chromium alongside the built file. It uses an isolated browser context, serves the file from memory at a test URL and rejects other requests. It checks navigation to every topic, route order, cross-tab bookmarks, mobile topic menus, interactive diagrams, source downloads, opening each exercise, separate progress, and returning to an unfinished answer. It does not contact GitHub or start Order Lab. Both scripts prefer a system `chromium` executable when one is available.
