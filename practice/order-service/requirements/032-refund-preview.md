# 032 — Can support offer a partial refund?

**Status** ready

A customer bought three units at MYR 10 each. Support wants to offer MYR 17 back. One earlier refund appears twice in the provider export. A second invoice uses the same provider reference. Which evidence belongs in the calculation?

Use [operation identity](../../../software-design/reliable-asynchronous-operations.md#topic-68), [partial refunds](../../../software-design/transactional-system-design.html#topic-131) and [rule precedence](../../../software-design/combining-rules.html#topic-168). Draw the [direction of each relationship](../../../software-design/relationship-reasoning.html#topic-155) before you code.

## Capture the facts first

Start [Order Lab](../README.md) and open [the repeated callback](http://localhost:8080/workspace/refund-preview/sample/repeat/facts). Replace `repeat` with `waiting`, `conflict` and `held`. Predict each decision before removing `/facts`. The decision URL returns HTTP 501 until you finish the policy. No order, Redis lease or previous exercise is required for these samples.

For an existing invoiced order, use `/workspace/refund-preview/{orderId}/facts`. The order and invoice are real development rows. The provider history, payment in full and proposed amount are simulated. All amounts are positive MYR minor units. There is no money movement or database write.

## Implement one decision

Open [RefundReviewPolicy.decide](../src/main/java/dev/learning/orders/workspace/RefundReviewPolicy.java) at TODO 032. The [controller](../src/main/java/dev/learning/orders/workspace/RefundPreviewController.java) passes a Java record, an immutable group of named fields with accessors such as `request.invoice().totalMinor()`. Return an `Action`. Spring sends its name as JSON.

Apply these rules in priority order. Only events on the requested invoice count. Within that invoice a provider refund ID identifies a single operation.

1. A finance hold blocks the offer even when the evidence is incomplete. Return `HOLD`.
2. An unresolved outcome, inconsistent copies of an operation or historic settlements beyond the invoice total require `RECONCILE`. Each row represents the provider's current state. The feed has no ordering guarantee. Two different states for one ID are conflicting evidence.
3. Only settled refunds consume the balance. Identical copies describe one effect. A confirmed `FAILED` operation consumes nothing. A request above the remaining amount yields `EXCEEDS_BALANCE`.
4. An otherwise valid offer **above** MYR 15 needs a second operator, `NEEDS_APPROVAL`. Other valid offers are `ELIGIBLE`.

## Review

Trace the four samples, a failed refund, a request of exactly 1500, a request equal to the remaining amount and one unit over. A reordered feed and an unrelated invoice must leave the decision unchanged. Show how you avoid arithmetic overflow with large amounts. Keep the policy free of I/O.

Now two operators read the same preview. Explain what must happen before a real provider call, including a timeout after submission. Identify what proof belongs to the approver and which operation to reconcile. The exercise ends at preview. No payment integration is needed.
