# 031 — Hand off a report pilot under pressure

**Status** ready

The sponsor wants a Friday pilot. A forwarded message promises full coverage. Lead a short meeting, agree on the workload and hand the decision to the next shift.

Open the [meeting cards](../docs/workshop/031-handoff-the-report-pilot.md) at **TODO 031**. Work alone by covering later cards, or let someone else read the quoted lines. Try speaking each reply before writing a shorter version. Replace only the proposed messages in your worksheet. No real messages need sending.

## What is already in Order Lab

Inspect [the report view](../src/main/java/dev/learning/orders/workspace/OrderReportReadService.java). Compare the fields a live report supplies with the freshness information a stored report would need. The proposed pilot assumes a working refresh feature. Its roles, staffing, timestamps and policy are fictional. No implementation of [012](012-materialize-product-order-reports.md), deployment or service startup is needed.

## Review the handoff

- A listener can tell which business outcome matters, who can accept a delay and who owns a policy exception.
- Your rota includes both preparation and follow-up. Your offer survives the changed staffing or states exactly what must move.
- The correction reaches everyone who received the claim. Private feedback invites a different account of events.
- The final log distinguishes a request, a read-back and a verified outcome. A replacement operator can act if verification fails.

Practise [handling uncertainty](../../../software-design/design-review-practice.html#topic-149), [questions inside questions](../../../software-design/changing-questions.html#topic-162) and [confirmed handoffs](../../../software-design/working-through-disagreement.html#topic-220).
