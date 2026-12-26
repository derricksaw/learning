# 023 — Recover a label after a lost reply

**Status** ready

A packer needs exactly one usable shipping label for parcel P. A paid carrier reports that somebody already bought postage. The warehouse sees no result. Would you allow another attempt?

Read [the existing simulator](../src/main/java/dev/learning/orders/shipping/DemoCarrierGateway.java) and [shipping service](../src/main/java/dev/learning/orders/shipping/ShippingLabelService.java). They model local calls. Every success generates a fresh demonstration reference. The [incident packet](../docs/workshop/023-shipping-recovery.md) introduces a proposed paid integration, broker and delayed callbacks. These are design inputs for the exercise. There are no actual charges, external requests or setup steps.

## Your change

Start at `TODO 023` in the incident packet. Work through the sections in order, keeping a copy of the decision made before the new evidence arrives. Design a recovery procedure that a second operator could follow after your process crashes. Use [partial failure](../../../software-design/reliable-asynchronous-operations.md#topic-67), [queues](../../../production/message-queues-and-delivery.html#topic-70), [transactional intent](../../../software-design/reliable-asynchronous-operations.md#topic-72) and [compensation](../../../software-design/state-machines-and-business-workflows.md#topic-73) as needed.

## Acceptance

- Explain what the current API can promise for a busy response and what remains unknown on a timeout. Identify which component would own each new piece of durable evidence.
- Trace one no-crash case, duplicate delivery and two workers racing a manual action. Label all local commits, provider effects and acknowledgements. Show a shortest counterexample to a naïve retry rule.
- Rehearse the conflicting callback with a second operator. State the [safety and progress promises](../../../software-design/testing-guarantees.html#topic-179), the assumptions they need, the waiting deadline and how to resolve a disagreement with the carrier ledger. Distinguish what cancellation can reverse from what it can only compensate.

Review the saved traces against both versions of the provider contract. Carrier format translation and the Java claim algorithm stay outside this exercise.
