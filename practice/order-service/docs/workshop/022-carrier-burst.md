# 022 · Carrier desk routing worksheet

[Exercise 022](../../requirements/022-carrier-burst.md) · [Local limits](../../src/main/resources/application.properties) · [Carrier simulator](../../src/main/java/dev/learning/orders/shipping/DemoCarrierGateway.java)

The real console selects A or B explicitly. Each API has **two local slots** for shipping labels and returns `503 CARRIER_BUSY` if it cannot claim one. The simulator normally waits 1,000 ms. The experiment below adds a slowdown on B. There is no automatic rerouting, waiting room or real postage purchase in this baseline.

## Replay one burst

Arrivals are at the capacity check. Ignore order lookup and network duration. Every admitted call succeeds, holding a slot for **1 s on A** or **2 s on B**. Release slots before processing arrivals at the same instant. Process simultaneous arrivals in row order. The six orders are distinct.

| Order | Arrival (s) | Original route | Active counts A/B immediately before arrival | Admit or reject | Finish (s) |
|---|---:|---|---|---|---|
| P | 0.00 | A | | | |
| Q | 0.00 | A | | | |
| R | 0.25 | A | | | |
| S | 0.50 | B | | | |
| T | 1.00 | A | | | |
| U | 1.25 | B | | | |

**TODO 022** · Fill in the table. Copy it for a second replay with a rule that uses the number of outstanding requests. Specify ties and how stale counts affect the claim. Compare both outcomes after all work has drained. Give a reason the original busy response proves something that a dropped connection cannot.

## Challenge the proposed upgrade

In this scenario the carrier permits **at most three concurrent calls across the entire fleet**. It immediately rejects an excess attempt without charging for it. Ignore overhead. Before proposing any new routing, identify when the second replay might exceed the limit. Explain why a routing estimate might still be wrong.

| Option | Slots and service time | Hourly API cost |
|---|---|---:|
| Current | A and B as above | $0.48 |
| Larger A | A gains two slots, B unchanged | $0.66 |
| Extra C | Add C with two slots at 1 s each | $0.72 |

**TODO 022** · Give an ideal sustainable upper bound in successful labels/s for each option under the global limit. Assume a perfectly informed dispatcher, a constant backlog and no other bottlenecks. Identify which calls should occupy the scarce slots. For a full hour at those bounds, compare fleet cost per 1,000 successes. Repeat at 1,800 evenly spaced arrivals per hour. Assume all options stay powered for the hour and the carrier bills $0.01 per success. In a separate steady minute, 120 admitted calls complete with a mean holding time of 1.4 s and another 30 arrivals are rejected at the door. Estimate mean occupied slots. Show what goes wrong if you count rejected arrivals in throughput but use only admitted work for holding time.

## The caller who never gets through

**TODO 022** · Suppose a known busy response triggers a retry every second, just after a fresh arrival takes the last free slot every time. Explain how [starvation](../../../../software-design/testing-guarantees.html#topic-183) persists. Compare one bounded queue with one immediate rejection policy. Draw the waiting location and set a deadline. Identify the resources still held during a slow admitted call, using [the service source](../../src/main/java/dev/learning/orders/shipping/ShippingLabelService.java). Distinguish limiting concurrency from [stopping calls to an unhealthy carrier](../../../../production/operating-through-failures.html#topic-76).

**TODO 022** · Draft a [load rehearsal](../../../../production/performance-in-practice.html#topic-91). Specify an offered rate independent of completions, a burst, a slow B interval and recovery. Choose a stop threshold and a measurable return to health. No live load generator is required.
