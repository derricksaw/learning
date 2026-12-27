# Repository Guidelines

## Project Structure

This repository contains Markdown learning notes and practice applications under `practice/`, starting with the Spring Boot application at `practice/order-service/`. Topic folders include `java/`, `software-design/`, and `production/`. `README.md` explains the learning workflow; [.agents/skills/learn/SKILL.md](.agents/skills/learn/SKILL.md) defines the note workflow, [.agents/skills/learn-deep/SKILL.md](.agents/skills/learn-deep/SKILL.md) defines the Gemini Notebook deep-research and "Build a site" workflow, and [.agents/skills/exercise/SKILL.md](.agents/skills/exercise/SKILL.md) defines the exercise workflow. The application has its own source, test, and requirements directories and shares this repository’s Git history. Keep workflow instructions outside topic folders.

## Development and Validation Commands

Run note-maintenance commands from the repository root:

- `rg --files -g '*.md'`: list notes and documentation.
- `rg -n -i 'transaction' java software-design production`: find related material before adding content.
- `git diff --check`: detect whitespace errors in tracked changes.
- `git diff -- AGENTS.md`: review contributor-guide changes.
- `git status --short`: identify modified and untracked files.

For the application, use `scripts/dev.sh` or the documented Compose setup in `practice/order-service/`; read its local `AGENTS.md` first. Run `./mvnw verify` for existing backend checks and `npm --prefix frontend run build` for the frontend. New exercises use code review by default; add exercise tests only when requested. Read individual notes directly. When a published path lesson, path table or reader source changes, follow [the reader build guide](tools/reader/README.md) and run `python3 tools/reader/build.py --check` on the intended edition. A local-only lesson can stay outside the published reader. Review newly created, untracked files directly; ordinary `git diff` does not show their contents.

## Markdown Style and Naming

Use descriptive kebab-case filenames, such as `java/java-agents.md`. Start each note with one `#` title and organize concepts under descriptive headings. Use concise explanations, tables for comparisons, and Mermaid for flows or concurrency. Introduce general concepts before framework-specific implementations. Label fenced code blocks with their language and identify illustrative code. Prefer relative links between notes and authoritative links for external claims.

## Content Verification

Preview Markdown, check relative links, and validate Mermaid syntax when changing diagrams. Verify technical claims against primary documentation when needed. Run examples when practical; state when examples were not executed. There is no coverage target or test-file naming convention.

## Teaching approach

When a topic starts with `path` followed by a number, such as `/learn path 09` or `/learn-deep path 09`, look up the numeric ID in [the learning path](learning-path.md). Accept leading zeros. Use the row's title and description as the starting scope and keep any additional user focus. Follow the linked title to the current lesson. An entry under Planned paths has an outline only. Keep proposals separate from available lessons until the learner requests that topic and a working lesson is ready. Links inside descriptions are related reading. Verify the scope against the actual content and maintain the topic link when adding or refining a lesson. Leave the learner’s progress unmarked. If the learner requests a path topic without an ID or supplies an out-of-range ID, ask for the intended topic. Leave ordinary topic names and exercise numbers alone. The path is a reference, with no required schedule or changes to the learning queue.

Choose the explanation around what the learner should be able to predict, draw or decide. Establish the underlying idea in language-independent terms. Bring in a concrete implementation, real constraints and competing choices where they clarify the idea. Distinguish documented behaviour, measured results and illustrative scenarios. Use the learner's questions and prior attempts to adjust depth. Let the topic determine structure, visual treatment and emphasis without quotas, compulsory chapters or a universal sequence.

For example, build a diagram stroke by stroke and critique an ambiguous arrow. Trace an index lookup against an execution plan. For a rare failure, vary the impact or workload while keeping the rate fixed, then ask what would change the decision. Choose a check that tests transfer to a new case. Keep a lesson self-contained and coding exercises separate. Use the practice application as an optional example unless the learner specifically asks to study it.

## Learning Workflow

For [interview](.agents/skills/interview/SKILL.md), [drill](.agents/skills/drill/SKILL.md), [draw](.agents/skills/draw/SKILL.md), [challenge](.agents/skills/challenge/SKILL.md), [simulate](.agents/skills/simulate/SKILL.md) and [review](.agents/skills/review/SKILL.md), match the full slash or dollar command, such as `/interview path 115` or `$draw path 04`. Run practice in chat, one prompt at a time. Leave transcripts and progress out of the repository. Use `/review` for learning recall only when the learning context is clear. Preserve ordinary code review behaviour.

Use [learn-review](.agents/skills/learn-review/SKILL.md) for `/learn-review`, `$learn-review` or a critique of a note. Keep it read-only unless fixes are requested. For new path topics or changes in scope, maintain the matching prompt and worked answer in [recall.json](tools/reader/recall.json). Never put a learner's personal correction in that file.

Match the complete command before treating a request as ordinary learning work. For `/learn-local`, `$learn-local`, or `/learn --local` and `$learn --local`, follow the [learn-local skill](.agents/skills/learn-local/SKILL.md) together with the shared learn guidance. Author offline HTML in the checkout. Keep the lesson, assets, index changes and follow-ups on that lesson unstaged and unpublished unless explicitly requested. This overrides the standing publication rules below.

For `/learn`, `$learn`, or other learning-note requests, read the repository's learn skill. For `/learn-deep`, `$learn-deep`, or explicit NotebookLM deep-research requests with interactive learning material, read the repository's learn-deep skill. Search existing notes and integrate matching material without duplication. Create new notes directly in the closest category, choosing a descriptive filename without requiring preview or location approval. Prepare or refine understanding questions and validate the learning changes. In the publishing workflows, commit and push each note creation or refinement, including follow-up refinements. Exclude local-only work, including changes in shared index files. Learner code completion and review-only changes remain local unless explicitly requested. Do not move, rename, or delete notes without authorization.

## Practice workflow

Use English for learning notes, explanations, diagram labels and exercise instructions. Use the exercise skill for `/exercise`, `$exercise`, or an explicit TODO exercise request. Prefer a supplied topic. Otherwise use the active learning topic in the conversation, and ask for a topic or note if the focus is unclear. If the user requests both a note and an exercise, provide the note first. Put exercises inside the working application, using real features and deliberately incomplete or inefficient implementations where appropriate; do not create isolated learning labs.

For optimisation exercises, preserve an executable V1 baseline, annotate its EXPLAIN observations, implement improvements in V2, and retain comparable before/after evidence. Keep these query-version labels distinct from migration numbering and production rollout versions.

Build supporting application code, setup, and fixtures so the learner can work directly on a small set of topic-related gaps. Explain unfamiliar framework syntax directly; guide and review the target problem without filling its solution unless asked. Additional applications or services are allowed when the topic requires separate boundaries, including microservices. Share the parent Git history and inspect existing learner work before editing.

## Commits and Pull Requests

Local history uses short messages (`Initial commit`, `commit`); no strict convention is established. Prefer descriptive imperative subjects, such as `Clarify transaction isolation diagrams`. Keep commits focused. PRs should describe the learning change, list validation, and link relevant issues; include a rendered preview for significant visual changes.

Staging task-related files with `git add <path>` is allowed without additional approval. Learning-note creation/refinement is standing authorization to commit and push its notes, questions, assets, and note index updates; inspect staged and outgoing changes to exclude learner solutions and unrelated work. Code completion, review cleanup, and completion-status updates alone do not authorize commit/push. Other work requires an explicit request. New files remain untracked until staged, and pushing only transfers commits. Never include secrets, `.env` files, or unrelated changes.
