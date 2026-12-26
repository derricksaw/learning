# 029 — Before the first paid label

Read [the local capacity check](../../src/main/java/dev/learning/orders/shipping/ShippingLabelService.java). Assume the default two slots per API instance. This fictional carrier contract is independent of the scheduling case in [022](../../requirements/022-carrier-burst.md) and the recovery protocol in [023](../../requirements/023-shipping-recovery.md). Today the shared prepaid account has **two purchases left**. Attempting a purchase after credit runs out freezes all depots on that account until tomorrow. Each accepted purchase is final. The partner offers a lookup by shipment reference and no automatic duplicate protection.

## Test the promise

> “The two-slot limit makes retries safe. We can always turn it off.”

**TODO 029** · Draw a sequence where neither API ever uses more than one slot but the account freezes. Mark who else loses service. Then take away one purchase reply after acceptance. Which two promises must hold before another depot can buy? Identify the point after which a feature switch cannot undo the purchase. Specify a minimum safety rule even if a queue or Redis is unavailable.

## Select a bundle

For the pilot, the partner requires both an account-wide credit reservation and a human check on every uncertain purchase before any repeat. The pre-reviewed **M** package supplies both. No other package meets those terms on its own. You have 16 engineering hours. The replay IDs are distinct past **delays**, with equal weight for this exercise. Each listed package would have avoided those delays when its prerequisites were present.

| Package | Hours | Prerequisite | Delays avoided |
|---|---:|---|---|
| M · Required controls | 6 | None | 1, 2 |
| A · Operator lookup shortcut | 4 | M | 2, 3, 4 |
| B · Backlog warning | 6 | M | 4, 5, 6 |
| C · Pre-fill partner evidence | 6 | A | 3, 7, 8 |
| D · Rebalance dispatch windows | 10 | M | 3, 5, 7 |

**TODO 029** · Compare feasible bundles using unique incident IDs. Identify what the last package adds and what work it displaces. Re-rank if delay 8 alone jeopardises a contract. State the smallest acceptable pilot and one risk a wider rollout would introduce.

## Is more information worth a delay?

Use this separate estimate of total loss in MYR, including build time, for three compliant scopes. Low and high demand are the only futures here.

| Scope | Low demand | High demand |
|---|---:|---:|
| Full pilot | 100 | 1,000 |
| Limit to one depot | 300 | 400 |
| Defer | 600 | 200 |

**TODO 029** · Without trusted probabilities, subtract the best loss in each column from each option. Choose by smallest worst regret. Now suppose high demand has probability 0.25 and a four-hour forecast would identify the future perfectly. It costs MYR 80 in missed pickups, with no change to engineering hours. Compare expected loss with and without waiting. How sensitive is the answer to forecast quality?

## Keep or replace the workaround?

After the pilot, a manual reconciliation step costs six staff hours a week. A proposed tool still needs 32 hours to build and one hour per week to maintain. Twelve design hours are already spent. Treat hours as equal and the tool as available from week one. The carrier may retire this integration after four weeks or after twelve. A second partner is rumoured.

**TODO 029** · Calculate the break-even point and compare both horizons. Defend what to build now and what to leave adaptable. Give the strongest argument for the competing option. Name evidence that could overturn your preference. Record separate triggers for a single repeat purchase and a rising delay rate, with an owner and a condition for lifting restrictions.

**TODO 029** · Review later. Suppose the first Friday had no delays. Assess your earlier choice using only information available at the decision, then identify what this outcome changes.
