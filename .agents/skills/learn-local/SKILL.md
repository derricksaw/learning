---
name: learn-local
description: Create or refine an offline HTML learning note with custom inline SVG and purposeful interactions in the style of Visual Notes. Use for /learn-local, $learn-local, /learn --local, $learn --local or an explicit request for a locally authored visual lesson. Keep the work unstaged and unpublished, including follow-ups.
---

# Learn locally

Use the text after the command as the topic and any extra focus. Use the active lesson for a follow-up. If neither identifies the subject, ask for it. Resolve paths from the repository containing this skill.

Read the [learn skill](../learn/SKILL.md) for note selection, teaching, visuals, questions and verification. Apply the [repository teaching approach](../../../AGENTS.md#teaching-approach). The following local rules override the shared format, research and publication defaults.

- Author the lesson directly in the checkout. Use supplied material, local notes, code, documentation and reproducible local examples. Skip NotebookLM, uploads, external generators and network research unless the user explicitly requests external help. Qualify claims you cannot verify locally.
- Leave the note, assets and index edits in the working tree. Preserve existing staged and unstaged work. Do not stage, commit, push, publish, open a PR or change Git configuration. Keep this mode for follow-ups on the same lesson until the user explicitly changes it. A separate ordinary `/learn` request keeps its usual defaults.

## Choose the source

For `path <number>`, match the numeric ID in [learning-path.md](../../../learning-path.md), accepting leading zeros. Follow the **title link** and preserve its exact fragment. For example, `path 009` leads to `#topic-09`, while `path 55` uses `#indexes`. Use the row's description and the learner's focus to set the scope. Inspect neighbouring sections in a shared lesson so edits preserve their navigation and behaviour.

Check the [note index](../../../README.md#note-index) and the relevant source files before writing. Refine matching material in place. Treat the bundled `learning-path.html` as a snapshot. Work on the source lesson and leave the snapshot alone unless the user requests a refreshed edition. For a requested refresh, follow the [reader build guide](../../../tools/reader/README.md) and keep the result local too.

- For a new topic, create a standalone `<category>/<descriptive-topic>.html`. Honour an explicit format request. Give new numbered sections stable IDs consistent with the path.
- For existing HTML, keep its path, useful examples and working interactions. Improve the requested material and remove duplication.
- For a matching Markdown lesson, retain the source and its anchors. Put the interactive walkthrough in `assets/<note-name>/<topic>.html` beside the source, reuse an existing companion when possible and link both ways. Give the learner the HTML link first. Avoid a second prose copy.

## Design for the decision

Identify the question the learner should be able to answer unaided. Work through a concrete case with named objects and observable evidence. Explain the principle in language-independent terms and show where a real constraint changes the outcome. Distinguish measurements from illustrative data. Keep Order Lab and coding tasks separate unless requested.

Apply the shared [visual teaching examples](../learn/SKILL.md#explain-visually-first) and [SVG guidance](../learn/SKILL.md#build-and-check-custom-svg). Inspect the closest local example. **Author custom inline SVG wherever the learner would otherwise have to reconstruct a relationship, sequence or trade-off mentally.** Place the drawing beside the passage that needs it. Keep a simple table, sketch or short explanation when it answers the question more directly. Let the subject determine the layout and number of figures.

For an interaction, ask the learner to predict what will change. Keep the controls, drawing and explanation together. Preserve the identity and position of unchanged objects. Update the relevant marks and the accessible explanation together, then let the learner replay the case. Include a transfer question with a reasoned answer.

Apply the shared [recall guidance](../learn/SKILL.md#help-the-learner-remember) inside the offline note. For a complicated diagram, let the learner reconstruct a missing step from a partial view. Reveal the step and its effect on the decision. A changed constraint can make a competing approach preferable. Use an existing interaction or a simple disclosure when it fits. Keep the exercise usable without the bundled reader or a chat session.

In [Domain modelling](../../../software-design/technical-modelling-fundamentals.html#topic-04), try **No show**. The visit disappears while booking B17 still reserves the slot. Switch to **Rules** to see how many visits each booking allows. The next challenge asks the learner to redraw the relationship when one booking can cover two visits.

## Deliver a file that works offline

Use a clear opening question, legible headings, short explanatory passages and generous spacing. Match the visual hierarchy of the nearby lessons. For a new page, a dark introduction, serif headings, system-font body text and restrained colour on a light reading surface are useful starting points. Label arrows, units and states directly. Give longer lessons in-page navigation.

Keep CSS, JavaScript, diagrams and essential data in the HTML. Open it directly with the network disabled. The initial drawing, activities and answers must work without a server, CDN or installation. Links to sources and related notes may remain ordinary links.

Update the root note index for new or changed scope and repair relevant path links locally. Leave progress and the learning queue unchanged.

Run the [static checker](scripts/check_note.py) from the repository root when Python 3 is available, substituting your HTML and any separate SVG assets.

```sh
python3 .agents/skills/learn-local/scripts/check_note.py software-design/finding-the-question.html
```

Follow the shared rendering checks on the local file. If browser policy blocks `file://`, load the HTML in memory with network access disabled and report that direct file opening remains unverified. Try a phone width such as 360 px and a desktop width such as 1280 px. Check long labels after a state change, resize the page and confirm the same facts are still legible. Verify keyboard operation and the return to the initial state. Check relevant topic links, review new files directly and inspect the diff for unintended edits.

Apply the shared [review before delivery](../learn/SKILL.md#check-the-lesson-before-delivery) to substantive changes, keeping reviewers offline and the work unpublished. Return a clickable link to the HTML, one thing to try from memory, the checks performed and any unverified claims or rendering. State that the changes remain local.
