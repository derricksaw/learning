# 030 — The fast page that never arrived

A fictional pilot routes two depots through Order Lab's [order history query](../../src/main/java/dev/learning/orders/workspace/OrderHistoryRepository.java). Each request asks for 25 rows with the same filters. North uses the alternative query in week 3. South stays on V1. The fixed deadline is two seconds. Every attempt either returns within it or times out.

> “The new query cut the mean from 720 ms to 400 ms. Let's move South today.”

**TODO 030** · Write the claim you actually need to evaluate for the release. Define the unit, eligible requests, baseline and the outcome you wish you could observe for exactly the same traffic. What would be a useful second measure?

## Client trace summary

Each line contains one week of North traffic. Shallow means offset zero. Deep means offset 20,000. Means include completed replies only. The timeout counter comes from callers.

| Week | Page | Attempts | Timeouts | Mean completed time |
|---|---|---:|---:|---:|
| 2 | Shallow | 200 | 0 | 240 ms |
| 2 | Deep | 800 | 0 | 840 ms |
| 3 | Shallow | 800 | 0 | 300 ms |
| 3 | Deep | 200 | 40 | 900 ms |

**TODO 030** · Rebuild the two dashboard means from counts. Compare each page type and the share meeting the deadline in each week. Count a timeout as the full two seconds of waiting and recompute mean caller wait at the old 20/80 mix. Say precisely what that comparison measures. Can you recover the uncensored server time from these data?

## Is South a fair comparison?

The release lead prioritised North because of its unusually high backlog of deep searches. Ahead of week 3 North cleared much of that backlog. Here are deadline successes per 1,000 attempts, measured the same way in both depots.

| Depot | Week 1 | Week 2 | Week 3 |
|---|---:|---:|---:|
| North | 970 | 1,000 | 960 |
| South | 990 | 990 | 980 |

**TODO 030** · Subtract South's week 2 to week 3 change from North's. What stability assumption would turn this into an effect estimate? Use the preceding interval to challenge that assumption. Draw arrows from backlog to routing and page mix, from query choice through database wait to completion time, and from completion to dashboard inclusion. What question would you answer if you held database wait fixed?

## One more fact

The alternative client also loads the next page automatically after each successful operator request. The table counts only deliberate requests. Both clients share the same database. Nobody recorded how many automatic loads South had to compete with.

**TODO 030** · Trace an effect that crosses from North to South. Propose a comparison that can distinguish the query change from the client change, including a unit of assignment, a stopping rule and a check for spillover. Revisit your recommendation in two sentences.
