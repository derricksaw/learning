# 024 — Can the report change go live?

**Status** ready

The finance lead compared the grand totals from two queries and approved a wider rollout. An operator says a quiet product disappeared. Build a read-only comparison tool before changing anyone's traffic.

Start with the [response contract](../docs/api.md#v1v2-query-comparison-and-report-sources) and [report reader](../src/main/java/dev/learning/orders/workspace/OrderReportReadService.java). Use [backward compatibility](../../../production/release-safety.html#topic-99), [progressive delivery](../../../production/release-safety.html#topic-101) and [retiring an old calculation](../../../software-design/platform-system-design.html#topic-139) when deciding what the comparison proves.

## First run

Use Python 3.11 or later from `practice/order-service`. The two [V1](../scripts/024-v1.json) and [V2](../scripts/024-v2.json) responses are illustrative fixtures from an unchanged data set. They work without a server, cache or completed SQL exercises.

```bash
python3 scripts/024-report-gate.py --inspect
python3 scripts/024-report-gate.py --stable
```

The first command validates the metadata and row shape of both responses. The second fails explicitly while the comparison is unfinished. `--stable` records your assertion for the current run that the underlying data did not change between reads. The flag cannot freeze a live database.

## Your change

Implement `differences` at `TODO 024` in [the rollout script](../scripts/024-report-gate.py). Each input is a list of Python dictionaries, one dictionary per product. Return a list of short messages with the product ID and the offending field or structural problem. An empty list means the checked rows agree.

- Product IDs must be unique and increasing in each response. Name duplicates and ordering errors independently of the totals.
- The same products must appear, including products with no orders. Report missing and extra IDs.
- For every unambiguous match, preserve the exact product name, order count, units, invoice count and billed amount in integer MYR minor units. Report all changed fields. Extra optional fields are allowed.
- Ignore the expected envelope differences in version and generation time. Leave the SQL in [011](011-optimise-product-order-reports.md) and both fixtures unchanged.

## Review and release rehearsal

1. Predict the supplied differences. Confirm that the completed tool stops with exit code 1 and shows each discrepancy. On private copies, try an identical list, a duplicate and a reordered list. Matching rows return 0. Missing evidence, including an API error or absent stability confirmation, must leave the gate on hold with exit code 2.
2. Write a [mixed-version plan](../../../production/release-safety.html#topic-100) for old clients relying on the default and new clients opting in. One API is still old. Compare rolling deployment with a separately routed canary. Define the cohort, who owns the switch, and what to observe before expanding and eventually removing it. Which defect needs a [database check](../../../production/operational-readiness.html#topic-105) beyond the comparison function?
3. A defective cohort has already sent a spreadsheet to finance. Explain what [reverting traffic](../../../production/release-safety.html#topic-102) repairs. Describe who reconciles the sent file, how they reproduce its data, and how the [on-call engineer](../../../production/operational-readiness.html#topic-106) confirms recovery. Consider a catalog of 101 products when stating the [scope of the report](../../../software-design/transactional-system-design.html#topic-133).

**Optional local comparison.** Once 011 works, save both responses from `GET /workspace/order-report-view?source=live&version=v1` and its `v2` counterpart in separate files outside Git. Pass them with `--baseline FILE --candidate FILE`. Use a quiescent development database and confirm no inventory, order or invoice changes occurred between reads. A live V2 request returns 501 in the starter. Never treat that response as an empty report.
