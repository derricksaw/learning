# 025 · Recovery worksheet for supplier NORTH

[Exercise 025](../../requirements/025-supplier-recovery.md) · [Current supplier schema](../../src/main/resources/db/migration/V9__normalise_suppliers.sql)

Today, many products can share the same supplier code and email. This proposed extension would retain a signed register of routing changes. All times below are UTC on one day. The letters A, B and C stand for address references. The register stores no raw emails. A separate directory resolves active references.

## Which address belonged to dispatch D?

| Register sequence | Effective from | Recorded at headquarters | Reference | Sender's device time |
|---|---|---|---|---|
| 41 | 07:00 | 07:00 | A | 07:00 |
| 42 | 08:10 | 09:06 | B | 09:08 |
| 43 | 09:25 | 09:26 | C | 09:05 |

At **08:45**, D was sent using the latest effective routing change then recorded. Policy P1 allowed an active registered destination. At **09:00**, P2 added a second approval. D had no second approval. At 09:03 the 08:00–09:00 dispatch register was signed. Signed records require an appended amendment. A live dashboard may be rebuilt.

**TODO 025** · Draw the effective and knowledge timelines. Reconstruct D's original destination and policy verdict. Show the corrected destination for that dispatch time, then a fresh evaluation for a new request at 09:27 with the same approval evidence. Explain why the [sender clock](../../../../production/operating-through-failures.html#topic-75) cannot establish commit order. Trace the correction into the signed record, the dashboard and the delivered message. Specify what cannot be recalled and who should be alerted.

## Can we reopen?

At 09:30 a directory outage stops all dispatches. The recovery time objective is **25 minutes**. The maximum acceptable loss is **five minutes** of committed changes. A restore available at 09:42 contains everything through 09:20 only. At 09:47 a separate durable journal becomes available, complete through 09:29, including sequence 43. There is no evidence of later commits yet. At 09:53 the team can finish replay and verification if it begins immediately at 09:47.

**TODO 025** · For each checkpoint, distinguish available evidence, recovered state, possible loss and elapsed downtime. Show precisely when dispatch could resume and what additional evidence you would require. Assume a proposed two-partition read model by supplier code, each with one lagging replica. Draw where NORTH is read, written and copied. Explain which receipt would prove [the replica](../../../../database/consistency-and-recovery.html#topic-60) can safely answer. Specify a check for a missing journal range.

## The interrupted repair

In the proposed system an earlier batch, frozen at register sequence 42, selected products 7, 9 and 11 for rebuilding their routing summaries. It completed 7 before the outage. The restored checkpoint is uncertain. Live replay of sequence 43 can update all three. Product 14 joins NORTH immediately after reopening.

**TODO 025** · Place the batch and the live [event stream](../../../../production/performance-in-practice.html#topic-89) on one line. Identify which record can settle a dispute about the current destination. Specify identity, restart evidence, duplicate handling and a rule preventing the batch from overwriting a newer result. Give a coverage check for the frozen population and a separate check for 14. Compare a relational history table with a latest-value key store for the required reads and constraints. Outline a [migration](../../../../database/choosing-and-operating-storage.html#topic-63) from the current schema while old readers still run. Mark the last safe rollback and name any history you cannot infer.

## The old directory has a copy of A

An operator may see the active destination. An auditor may see the dispatch, approval, revision and actor identifiers for one year. Obsolete raw addresses must be suppressed on retirement, removed from online storage within one day and expire from backups within 30 days. Backups stay isolated until checked. The current local workspace has no identity boundary for these roles.

**TODO 025** · Draw the proposed access checks and [copies](../../../../production/operational-readiness.html#topic-104) across UI, reports, logs, replicas and restores. Decide which evidence to keep for replay, who controls it, and what must happen before a restored directory can serve requests. Name a verification step that would catch a retired address returned to a caller.
