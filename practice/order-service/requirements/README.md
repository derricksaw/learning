# Requirements

Each requirement is a focused exercise linked to what you learned. Choose a brief, then open its starter at the numbered TODO. The brief lists the supplied evidence, prerequisites and review criteria. Worksheets ask for drawings, decisions or explanations. Use a copy for your answers. Code tasks leave the implementation to you.

| ID | Requirement | Learning | Status |
|---|---|---|---|
| 001 | [Place orders without overselling](001-place-orders.md) | Transaction boundary and concurrent stock reservation | in-review |
| 002 | [Lock inventory before adjusting stock](002-lock-inventory-adjustments.md) | Pessimistic row locking and read-decide-write decisions | in-review |
| 003 | [Protect carrier calls with local CAS capacity](003-claim-local-capacity.md) | Atomic capacity claims and claim lifetime around carrier calls | in-review |
| 004 | [Reject stale stock corrections across instances](004-distributed-stock-corrections.md) | Shared database version checks across separate application processes | done |
| 005 | [Create an invoice once and coordinate rendering](005-invoice-idempotency-and-redis-lease.md) | Durable business-key idempotency versus an owner-checked Redis lease | done |
| 006 | [Normalise suppliers and preserve order reads](006-normalise-suppliers-and-optimise-orders.md) | Supplier fact ownership and preserved Inventory/Orders read contracts | done |
| 007 | [Explain production order queries](007-explain-production-order-queries.md) | Production SQL optimisation: explain production order queries | ready |
| 008 | [Optimise order filters, search and indexes](008-optimise-order-filters-and-indexes.md) | Production SQL optimisation: optimise order filters, search and indexes | ready |
| 009 | [Paginate a changing order history](009-paginate-order-history.md) | Production SQL optimisation: paginate a changing order history | ready |
| 010 | [Retrieve related order data efficiently](010-retrieve-related-order-data.md) | Production SQL optimisation: retrieve related order data efficiently | ready |
| 011 | [Optimise product order reports](011-optimise-product-order-reports.md) | Production SQL optimisation: optimise product order reports | ready |
| 012 | [Materialize product order reports](012-materialize-product-order-reports.md) | Stored report results, freshness, refresh concurrency and cost | ready |
| 013 | [Cache product order reports in Redis](013-cache-product-order-reports.md) | Cache-aside, TTL, invalidation, stampedes and recovery | ready |
| 014 | [Model packing progress](014-model-packing-progress.md) | Bounded contexts, aggregate invariants and ports and adapters | ready |
| 015 | [Review a batch for finance](015-billing-review.md) | [Logical thinking](../../../software-design/finding-the-question.html#topic-151) applied to order identity, batch scope and priority. Invoices supplies the facts. Complete `BillingReviewPolicy.decide` using existing order and invoice data. | ready |
| 016 | [Trace the supplier email](016-supplier-trace.md) | [Worksheet starter](../docs/workshop/016-supplier-trace.md) · Where does the supplier email on Inventory come from, and which failure can hide it through both API instances? | ready |
| 017 | [Which stock correction landed?](017-lost-correction.md) | [Worksheet starter](../docs/workshop/017-lost-correction.md) · Two operators entered the same quantity and both lost their replies. Does the new stock version identify the winner? | ready |
| 018 | [Specify a cancellation cutoff](018-cancellation-contract.md) | [Worksheet starter](../docs/workshop/018-cancellation-contract.md) · Can support promise a cancellation when a packer and finance may act on the same order? | ready |
| 019 | [Replace the demo carrier](019-carrier-boundary.md) | [Worksheet starter](../docs/workshop/019-carrier-boundary.md) · Which part of Order Lab should change when a carrier switches units or a shipping rule changes? | ready |
| 020 | [Plan a supplier cutover](020-supplier-cutover.md) | [Worksheet starter](../docs/workshop/020-supplier-cutover.md) · Can a supplier service ship independently if Inventory and the directory each require the other to upgrade first? | ready |
| 021 | [Measure order history reliability](021-history-sli.md) | [Python starter](../scripts/021-history-sli.py) · What can the browser prove about a slow history page when the server trace looks fast? | ready |
| 022 | [Route a burst of label requests](022-carrier-burst.md) | [Worksheet starter](../docs/workshop/022-carrier-burst.md) · Can one instance reject a label while another still has a free slot? | ready |
| 023 | [Recover a missing label reply](023-shipping-recovery.md) | [Worksheet starter](../docs/workshop/023-shipping-recovery.md) · When is it safe to retry a paid label request after the carrier loses the reply? | ready |
| 024 | [Check a report rollout](024-report-rollout.md) | [Python starter](../scripts/024-report-gate.py) · Could the V1 and V2 grand totals agree while finance receives the wrong figures? | ready |
| 025 | [Restore a corrected supplier directory](025-supplier-recovery.md) | [Worksheet starter](../docs/workshop/025-supplier-recovery.md) · Which destination was known at dispatch, and can the restored directory safely send again? | ready |
| 026 | [Recover the stock question](026-recover-the-stock-question.md) | [Worksheet starter](../docs/workshop/026-recover-the-stock-question.md) · The low-stock warning disappeared. Can you promise a new order while a picker waits for an existing one? | ready |
| 027 | [Assign independent reviewers](027-assign-independent-reviewers.md) | [Worksheet starter](../docs/workshop/027-assign-independent-reviewers.md) · Can each invoice receive an independent review in time after a reviewer calls in sick? | ready |
| 028 | [Price a missed document](028-price-a-missed-document.md) | [Worksheet starter](../docs/workshop/028-price-a-missed-document.md) · Can support cover one missing invoice document in ten thousand when several go missing before close? | ready |
| 029 | [Buy label safeguards](029-buy-label-safeguards.md) | [Worksheet starter](../docs/workshop/029-buy-label-safeguards.md) · Which protections would you fund before a carrier pilot if you had two engineering days? | ready |
| 030 | [Audit a history rollout](030-audit-history-rollout.md) | [Worksheet starter](../docs/workshop/030-audit-history-rollout.md) · Did the alternative history query help operators, or did slower requests disappear from the dashboard? | ready |
| 031 | [Hand off a report pilot](031-handoff-the-report-pilot.md) | [Worksheet starter](../docs/workshop/031-handoff-the-report-pilot.md) · What can you promise two depots when Friday’s report pilot lacks confirmed support cover? | ready |
| 032 | [Preview a partial refund](032-refund-preview.md) | [Java starter](../src/main/java/dev/learning/orders/workspace/RefundReviewPolicy.java) · Can support promise MYR 17 back when a provider callback appears twice? | ready |
| 033 | [Resume a private export](033-report-delivery.md) | [Python starter](../scripts/033-report-delivery.py) · What can a worker do after uploading a frozen report and losing the reply? | ready |
| 034 | [Rebuild supplier search](034-catalog-rebuild.md) | [Python starter](../scripts/034-catalog.py) · Can an older product record still appear in the previous supplier’s search results? | ready |
| 035 | [Allocate the last pickup slot](035-pickup-slot.md) | [Worksheet starter](../docs/workshop/035-pickup-slot.md) · What happens when a confirmation starts before a hold expires but reaches the store after a new hold commits? | ready |

004 is complete by code review: the guarded SQL and participating writers were inspected; its optional two-process demonstration was not run.

**Progress:** ready → in-progress → in-review → done. Keep the status here and in the requirement consistent. “Done” requires review and recorded evidence, not just written code. Requirements 001 and 002 have passed code review by inspection; their runtime checks remain pending, and 001 also needs its restart demonstration. Both the CAS component and shipping-label integration in 003 passed code review; runtime verification of the completed integration remains pending.

For an interruption drill, start at [026](026-recover-the-stock-question.md). For a whiteboard exercise, try [017](017-lost-correction.md). For code without a running stack, start at [021](021-history-sli.md) or [034](034-catalog-rebuild.md).
