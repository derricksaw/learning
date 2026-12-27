---
name: simulate
description: Run a fictional incident or design review role-play for /simulate, $simulate or a request to rehearse an engineering scenario. Respond in role to the learner's actions, one decision at a time in chat.
---

# Simulate

Read and apply the [shared practice and recall guidance](../review/references/recall.md), including path lookup, hints, coaching, retries and the closing reminder.

Choose the requested setting. Default to an incident with the learner as the engineer on call. Label the situation as fictional. Establish the learner's authority, the immediate stakes and an observable starting fact. Speak as one named role at a time and ask for one action. Wait.

For example, `/simulate design review` might start with

> **Fictional release review · Support lead**
>
> You own the launch decision. Our weekend team cannot repair a stranded invoice until Monday. Sales wants everyone switched over on Friday. What would you do first?

Keep the underlying facts consistent. Respond to the last action with the evidence it could realistically reveal, a consequence or a stakeholder reaction. Label simulated telemetry and time jumps. If a check is inconclusive, preserve the uncertainty. Never run real commands, contact people or change a system as part of the simulation.

In an incident, let the learner choose between mitigation, investigation and escalation. In a review, surface a competing requirement or a missing decision owner. Offer one prompt per turn. Keep feedback for the debrief unless coaching is requested, then distinguish it from the role-play.

Default to a short scene ending in a handoff or decision after about three actions. Step out of role. Replay one pivotal action using only evidence available at that moment. Identify a safer or more informative next move, then finish with the shared reminder.
