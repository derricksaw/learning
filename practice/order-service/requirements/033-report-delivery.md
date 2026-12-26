# 033 — Resume a private report after a crash

**Status** ready

Finance froze the live product totals at 09:15. A worker died between writing the file and recording the result. A sales correction arrived at 09:16. Can the operator resume the original export and safely notify finance?

Read [export jobs](../../../software-design/transactional-system-design.html#topic-128), [notification delivery](../../../software-design/transactional-system-design.html#topic-132) and [reconciliation](../../../software-design/reliable-asynchronous-operations.md#topic-78).

## Rehearse the handoff

From `practice/order-service` run `python3 scripts/033-report-delivery.py` with Python 3.10+. It pairs one frozen [report and eight receipt histories](../scripts/033-report-receipts.json). Histories are independent. The simulation gives the captured response an opaque revision named r7. No mail or file service is contacted.

To rehearse with a development report, save one response from [Order Lab's live report](http://localhost:8080/workspace/order-report-view?source=live&version=v1) outside the checkout and add `--report /path/to/report.json`. This replaces the frozen payload only. The histories remain illustrative. No earlier exercise is required.

## Choose one next action

Complete TODO 033 in [next_action](../scripts/033-report-delivery.py). A frozen dataclass supplies named, read-only fields. Return a single action string and leave side effects to a hypothetical worker. No loop, retries or network code are needed.

- A missing object before publication permits `UPLOAD`. An unrelated object at that key or a recorded publication without its file requires `INVESTIGATE`. Never overwrite a different revision.
- A matching object needs a durable publication record before anyone can be notified. Use `RECORD` to request that write.
- After publication, the private portal is available. Mail is optional. Respect the latest preference. Silent delivery or provider acceptance ends work with `FINISH`. Acceptance only means the provider has taken the message.
- With mail enabled, an unknown send outcome requires `LOOKUP` with the original operation identity. A confirmed failure or a first attempt permits `SEND` while fewer than two attempts have been made. After that use `ESCALATE`. Only send a portal link. The recipient must sign in.

## Show the result

Run with `--decide`. For each output identify the record that makes the action safe. Change just one fact to make the action unsafe. Include a missing file after publication and a user who opts out during a retry. Draw what the next worker observes if the process dies just after each external effect. Explain how a production system would bind the object to the report revision, control access at download time and prevent two workers publishing different results.

A review should establish why reopening live SQL would change the original job, where durable evidence is required and which uncertainty a provider lookup can settle.
