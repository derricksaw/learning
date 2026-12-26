# 031 — “We have cover until close”

[Order Lab's report view](../../src/main/java/dev/learning/orders/workspace/OrderReportReadService.java) names the data source and generation time. For this role-play, imagine a working materialized report with a verified refresh timestamp. Each depot receives its own copy. Keep the following cards covered until your turn.

## 14:45 · Sponsor

> “I need both depots live on Friday. We have already spent a sprint on this. Can we launch and just switch back if something goes wrong?”

**TODO 031** · Separate the two decisions. Ask one question about the outcome the sponsor needs. Invite someone holding contrary evidence to contribute without naming or pressuring them. Identify one reason the team might favour the proposal before hearing the evidence.

## 14:48 · Sponsor and finance

> “The board needs a demonstration from East by 16:00. West wants the report for a staff briefing at 16:30. We can move the briefing.”
>
> “We can serve a depot only after a human checks the source and verifies the snapshot is at most ten minutes old at delivery. If time is unknown, hold the copy. A controller alone can approve a change to this rule.”

The sponsor controls the demo date. The controller is unreachable today. A document already sent can be corrected, but the team cannot recall what a recipient saw.

**TODO 031** · Check your understanding with the sponsor. Give a concise reply to “Can we skip verification just once?” Then answer again assuming verification was merely a team preference. State what you would need to reverse your recommendation.

## 14:52 · Dispatch rota

One operator, Jo, is available 15:30–16:20. Each copy requires 15 minutes of preparation, five minutes to verify and deliver, then ten minutes of immediate follow-up. Jo must do all three steps continuously and can handle only one copy at a time. The snapshot is generated at the end of preparation. Jo can extend to 16:30 **only** if the duty lead confirms by 15:20.

**TODO 031** · Draw a schedule for each staffing outcome, linking each depot to its snapshot time, delivery age, operator and end of follow-up. Offer a scope and a decision deadline. State the strongest argument for covering both depots.

## 15:05 · A forwarded message

You told the sponsor “Jo covers both.” Your message has reached both depots. Jo responds privately, “I told you I could ask about the extension.”

**TODO 031** · Draft a correction to the whole audience, then a private reply to Jo. Take responsibility for the inference and invite correction. How will you tell whether the recipients now have the right plan?

## 15:20 · Shift change

No extension has arrived. You are leaving the room. Jo says, “Got it.” At 15:50 the only screenshot you receive shows East, source **materialized**, generated at 15:32. The on-call lead can stop dispatch.

**TODO 031** · Write a handoff naming the action, owner, deadline, evidence and fallback. Draft the read-back you need from Jo. Decide what the screenshot proves, what it leaves unknown and whether you would authorise a new delivery at 15:50. State who gets the next update if the deadline slips.
