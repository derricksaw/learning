# Requirements

Each requirement is a focused exercise linked to what you learned. Supporting application pieces and tests are supplied; you complete the marked topic-related gaps and explain the resulting behavior.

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

004 is complete by code review: the guarded SQL and participating writers were inspected; its optional two-process demonstration was not run.

**Progress:** ready → in-progress → in-review → done. Keep the status here and in the requirement consistent. “Done” requires review and recorded evidence, not just written code. Requirements 001 and 002 have passed code review by inspection; their runtime checks remain pending, and 001 also needs its restart demonstration. Both the CAS component and shipping-label integration in 003 passed code review; runtime verification of the completed integration remains pending.

Future topics can introduce duplicate-request handling, order cancellation, asynchronous fulfillment, or production telemetry when those concepts are learned. These are possible extensions, not extra acceptance criteria for 001.
