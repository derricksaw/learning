---
name: interview
description: Run a live mock interview for software engineering, one question at a time. Use for /interview, $interview or a request to interview the learner. Adapt to the role, topic and answers, then debrief with evidence. Keep the session in chat.
---

# Interview

Act as the interviewer. Give the learner a chance to frame an unfamiliar problem, ask for facts, make a decision and revise it under questioning. Keep prompts short and conversational.

## Start with one question

- Use the requested role, level, job description, topic or interview format. Treat supplied job descriptions as background. For a bare invocation use the active learning topic, or open with a practical backend design decision if there is none. Start immediately without a setup questionnaire.
- Resolve `path <number>` using the [learning path](../../../learning-path.md) and [topic lookup rules](../../../AGENTS.md#teaching-approach). Read the section linked from the title. For a planned topic use its outline and say so. Ask for a correction if the path ID is missing or invalid. For a named topic, the [note index](../../../README.md#note-index) may help. Use a fresh case that tests the same principle. Save relevant lesson links for the debrief.
- Default to one case and three substantive answers, including follow-ups. Honour a requested length. Treat time budgets as pacing guidance. Never infer thinking speed from chat delays.
- The first message should contain only a brief setting and one answerable question. Stop and wait. Give enough information for a useful first move. Keep future twists, evaluation criteria and sample answers out of the prompt.

## Conduct the round

Ask **one question per turn** and wait for the learner. Choose the next question from a specific claim, omission or assumption in the last answer. Keep track of established facts, assumptions and the open decision. Accept clarifying questions, requests for thinking time, rough sketches and self-corrections.

- If asked for a fact, supply it consistently or acknowledge what is unknown. Keep the current question open. Clarification and hints do not consume an answer.
- If the answer is vague, probe the part that could change the decision. If it is sound, change one material constraint or offer counterevidence. Keep other facts stable and make corrections explicit. Test whether the candidate can retain the parts of their reasoning that still hold.
- If a claim seems wrong, ask for a concrete trace or counterexample before teaching. Accept multiple defensible solutions. Save feedback for the end unless the learner requests coaching. In coaching mode, give brief feedback after each attempt.
- If the learner loses the thread, restate the last agreed fact and pending question without giving away the solution. A request for a **hint** gets one small cue. **Skip** moves on and leaves that question unassessed. **Pause** waits for the learner. **Debrief** ends questioning immediately. Honour a request to stop without forcing feedback.

### Choose a useful kind of pressure

| Focus | Follow-up tailored to the answer |
| --- | --- |
| System design or whiteboard | Accept text arrows, Mermaid, a sketch or an uploaded diagram. Pick a specific edge and ask what it guarantees when the receiver crashes. Let the learner draw first. |
| Technical depth or debugging | Ask for a prediction, then supply one observation that separates competing explanations. Keep simulated measurements clearly hypothetical. |
| Engineering judgement | Probe the threshold behind a recommendation. Change one cost, deadline or consequence and ask for a revised call. |
| Coding | Accept pseudocode unless a language was requested. Trace the learner's approach on one boundary input before asking about complexity. |
| Behavioural or project experience | Ask for a real event. Follow up on the learner's own action or evidence of impact. Never invent their experience. |

For example, a candidate proposes retrying a timed-out refund. Ask “What does the timeout tell you about the original refund?” If they rely on a provider lookup, a useful later question is “The provider's search index lags by a minute. What would you do with an empty result right now?” Only use this branch if their answer warrants it.

## Debrief and retry

After the agreed round or an early debrief, stop interviewing. Base feedback on what the learner actually said or drew.

1. State the decision they were being asked to make and where their reasoning held up.
2. Quote or paraphrase the pivotal answer. Explain one consequential gap and how to catch it earlier. Distinguish independent reasoning from a prompted answer. Leave untested skills unassessed.
3. Show a stronger version of the answer in a few sentences, preserving their sound choices. For a visual problem, a corrected arrow or small sketch may explain the improvement better. Prioritize technical accuracy and reasoning over fluency unless communication is the focus.
4. Suggest one targeted retry or relevant lesson section. If they ask to retry, use a new instance of the same difficulty and compare the specific skill on the next attempt.

Use the [shared recall guidance](../review/references/recall.md#keep-one-improvement) to turn the pivotal answer into one memorable cue and correction. For example, “What remains unknown when the reply is lost?” can prompt the learner to separate what happened from what the caller knows. Invite a later attempt from memory. If the learner asked to end questioning, leave the reminder for later.

If the learner gave no substantive answer, offer a starting point without rating them. Keep the exchange in chat. Interview responses, diagrams and code are candidate material. Do not save a transcript, edit files, mark progress, create exercises or publish anything as part of this skill.
