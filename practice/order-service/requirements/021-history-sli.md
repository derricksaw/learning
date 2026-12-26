# 021 — Did order history meet its promise?

**Status** ready

Support reports blank pages in **Orders → Order history**. The database team says its queries completed in under 100 ms. Decide how much a browser capture can establish before paging anyone. Start with [request timing](../../../production/production-request-lifecycle.md#topic-65), [missing telemetry](../../../production/production-request-lifecycle.md#logs-metrics-and-traces) and [service objectives](../../../production/alerts-and-incidents.html#topic-95).

## Work with the evidence

From `practice/order-service` run the following with Python 3.9 or later. No server or package installation is required.

```bash
python3 scripts/021-history-sli.py --inspect
python3 scripts/021-history-sli.py
```

The [sample](../scripts/021-history-sample.json) is a synthetic, stripped-down HTTP Archive (HAR). Each entry records a browser request. The first command shows eligible attempts in capture order. The script selects GETs to the two local proxy routes for V1 offset history, including the default parameters. It excludes other requests such as dashboard refreshes and unfinished V2 work.

A status of 0 means the capture lacks an HTTP response. A negative duration means there is no usable timing. The archive cannot tell us if the user actually saw the page. Review the [browser request](../frontend/src/api.ts) and [history screen](../frontend/src/pages/OrderHistory.tsx) for two ways their observations could differ.

## Your change

At `TODO 021` in [classify](../scripts/021-history-sli.py), return one string per attempt. The function receives an immutable record. Read the fields as `attempt.status` and `attempt.elapsed_ms`.

- A `good` attempt received HTTP 200 within 500 ms inclusive.
- Any other status, including zero, is `bad` regardless of timing. An observed late 200 also fails.
- When a 200 has no usable duration the result is `unknown`. Keep that attempt in the denominator.

The second command exits with code 2 until you implement the function. Then it prints counts and lower and upper bounds on the fraction of good attempts. Each retry counts separately. Predict the bounds on paper before comparing them with the output.

## Investigation and review

1. Use the third **eligible** request. A matching server trace, if correctly paired, shows 135 ms total with 88 ms in SQL. Account for what remains. How could [connection setup](../../../production/network-requests-and-retries.html#topic-64) and browser scheduling contribute? Pick a [measurement that could distinguish the two](../../../production/performance-in-practice.html#topic-90). The capture has no trace IDs.
2. In a separate complete monthly window, 19,800 of 20,000 attempts were good against an internal objective of 99.5%. Compute the allowed failures and the excess. Propose a [page rule](../../../production/alerts-and-incidents.html#topic-94) with a minimum sample, time window and responder. Explain what a missing capture would do to it.
3. A release happened just before the calls. Later, operations confirms 40 clients reloaded every second during a network slowdown. Sketch the [timeline](../../../production/alerts-and-incidents.html#topic-96), distinguish evidence for the trigger from evidence for amplification and propose a [verifiable prevention action](../../../production/alerts-and-incidents.html#topic-97).

For review, show the boundary at exactly 500 ms, the handling of missing timings for both success and error, and the counts behind both bounds. Explain why a selected HAR sample cannot establish a monthly service level or a contractual penalty.

**Optional replay.** With the local console running, use your browser's Network panel to export a development HAR with V1 history traffic. Pass its path as the positional argument after the script name. Keep the capture outside the repository and private. Even a sanitised archive can contain order details. The tool reads it locally and prints only eligible sequence numbers, instances, statuses, durations and aggregate results.
