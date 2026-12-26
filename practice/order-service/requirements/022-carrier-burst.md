# 022 — Can the fleet take the next burst?

**Status** ready

A warehouse supervisor says “The carrier can take four calls, so why did my third order fail?” Trace [how calls use a slot](../src/main/java/dev/learning/orders/shipping/ShippingLabelService.java), then use the [burst worksheet](../docs/workshop/022-carrier-burst.md) at `TODO 022`. Everything you need is on paper. No running services or completed implementation exercises are required.

[Exercise 003](003-claim-local-capacity.md) owns the atomic claim. Here, keep that code unchanged. Your job is to decide how traffic should reach two instances when service times differ. Refer to [capacity and latency](../../../production/performance-and-capacity.html#topic-80), [balancing load](../../../production/performance-and-capacity.html#topic-86) and [rejecting or delaying work](../../../production/performance-in-practice.html#topic-88).

## What to submit

1. A replay of the six arrivals with the original routes and one explicit replacement rule. Include the calls each instance holds, the decisions and the completion times.
2. A capacity and cost comparison under the slower-carrier constraint. Name what the worker holds, when it releases it and which constraint dominates under each proposal.
3. A short overload and recovery rehearsal for the on-call engineer. State a stopping rule, who can be starved, and what a healthy recovery would look like.

## Review

Trace the event exactly on a release boundary. Explain how a low average response time can coexist with poor service when busy responses are fast. Compare offered, accepted and completed rates using consistent units. Show the effect of directing work to a slow instance and calculate cost per successful label including idle capacity. A [steady interval](../../../production/performance-and-capacity.html#topic-82) and a finite burst answer different questions.

Keep the simulator's actual defaults separate from the worksheet's stress assumptions. State the limits of your recommendation in terms that the warehouse supervisor can check.
