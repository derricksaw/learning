---
name: learn-review
description: Independently review a learning note, diagram or lesson draft for correctness, explanatory depth, visual quality and recall. Use for /learn-review, $learn-review or an explicit request to critique learning material. Report findings in chat. Leave the files unchanged by default.
---

# Review a learning note

Review the teaching material. For practice recalling a topic, use `/review`. For a lesson author asking for an independent check, return findings to the author. Keep the review read-only. Do not stage, publish, record learner progress or call another review from within this review. If the learner also requests fixes, hand the verified findings back to the appropriate authoring workflow, preserving local-only and review-first instructions.

## Establish the goal

Use the supplied draft, path, file or active lesson. For `path <number>`, follow the [topic lookup rules](../../../AGENTS.md#teaching-approach) and inspect the exact section linked by the [topic title](../../../learning-path.md). Review a planned outline only as an outline. Otherwise consult the [note index](../../../README.md#note-index) if needed. Ask one clarifying question only if the target is ambiguous.

Read the actual source, including relevant untracked files and assets. For an edit, concentrate on the changed explanation and anything it can break. Identify what the reader should be able to draw, predict or decide. Try the prompt before opening the worked answer. Derive the outcome independently so an error repeated across the text, illustration and answer key cannot pass through agreement alone.

## Test the lesson

Apply the checks that fit the material. A short correction needs a focused check. For a larger lesson, follow the example from the first assumption to the final decision.

- **Mechanism and accuracy.** Trace specific values or events. Recalculate quantities with units. Find the actor enforcing each guarantee. Check consequential claims against code or primary documentation when needed and allowed. Distinguish examples, measurements and documented guarantees. Qualify anything unverified.
- **Limits and alternatives.** Try to break the explanation. Change one assumption, follow a failure or find a case where a reasonable competing design wins. Look for the point where production constraints change the answer and the evidence an engineer could inspect.
- **Technical expression.** Read the diagram without the surrounding explanation. Trace actions, direction, multiplicities, scale, timing, boundaries and changes of state. A learner should be able to point to the evidence. Suggest a specific custom SVG or intermediate frame when a key step is hard to reconstruct. Keep a clear table or a short explanation where it works.
- **Recall and transfer.** Cover the worked case. Can the learner reconstruct the rule or sketch from the cue alone? Check for answers leaked by captions, defaults or labels. Try the rule in a fresh case. Check that the reveal explains why, identifies the deciding evidence and accepts valid alternatives.
- **Fit and duplication.** Compare the nearest related section with the [path](../../../learning-path.md) and the note. Flag conflicting definitions, stale exercise links and repeated content that teaches nothing new. Preserve deliberate practice that tests a different skill.

For changed drawings or interactions, apply the [SVG and rendering checks](../learn/SKILL.md#build-and-check-custom-svg) in an isolated session. Inspect phone and desktop layouts, including a changed state and reset where applicable. Respect offline restrictions and avoid touching the learner's browser data. If you cannot render, separate source observations from visual claims.

## Report the smallest effective fixes

Lead with the highest-impact findings. For each, cite a file and section or line, show a reproducible counterexample, state what a learner might infer and propose a focused correction with a way to verify it. Flag material errors, misleading diagrams and unusable controls first. Omit speculative style preferences and numerical scores.

For example, if a retry diagram claims a timeout proves that payment failed, trace a committed charge whose reply was lost. Suggest ending the reply arrow before the caller, labelling the caller's outcome **unknown**, and asking which evidence could justify a retry.

If no material issue is found, say so. Close with what was tested and any relevant limits. Do not claim that a learner has mastered a topic from reviewing the lesson alone.
