# 029 — Spend two days on a safe carrier pilot

**Status** ready

A proposed carrier would charge for postage. Decide which safeguards the pilot needs, then defend what you leave out. Open the [decision record](../docs/workshop/029-buy-label-safeguards.md) at **TODO 029**. You can review the budget and the longer-term investment in separate sittings.

## Baseline

[ShippingLabelService](../src/main/java/dev/learning/orders/shipping/ShippingLabelService.java) claims local capacity around a call to [DemoCarrierGateway](../src/main/java/dev/learning/orders/shipping/DemoCarrierGateway.java). Inspect where the external call starts and ends. Today's simulator buys nothing. The paid carrier, replay cases and projected costs are fictional. All work stays in the decision record. No setup or live calls are needed.

## Review criteria

1. Trace one credit shortage across both application instances. Identify the point after which switching a feature off cannot undo a purchase. Explain which promise survives without a queue or Redis.
2. Show valid bundles, their unique coverage and uncovered cases. Keep mandatory controls, engineering time and uncertain estimates visible. Challenge your preferred option with the strongest alternative.
3. Check costs against a common horizon. Distinguish a future saving from time already spent. State what to measure after launch and what would trigger a change.

Use [first principles](../../../software-design/engineering-reasoning.html#topic-108), [challenging the proposal](../../../software-design/design-review-practice.html#topic-148), [trade-offs](../../../software-design/engineering-decisions.html#topic-118), [blast radius](../../../software-design/operational-risk.html#topic-117) and [overlapping safeguards](../../../software-design/choosing-safeguards.html#topic-198).
