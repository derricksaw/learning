# 028 — Is one missing document in ten thousand worth a release delay?

**Status** ready

Finance needs a decision before Friday. Support can usually recover a missing invoice document. The release lead wants to know whether evidence from a clean pilot justifies relying on that recovery.

Start at **TODO 028** in the [risk worksheet](../docs/workshop/028-price-a-missed-document.md). Start with a one-minute reply. For the second pass, use the supplied counts and a calculator. Check the alert policy as a separate decision.

## Application evidence

Read [document generation](../src/main/java/dev/learning/orders/invoicing/InvoiceDocumentService.java), [lease release](../src/main/java/dev/learning/orders/invoicing/RedisDocumentLease.java) and [document publication](../src/main/java/dev/learning/orders/invoicing/InvoiceDocumentRepository.java). Closing a Java resource in a try-with-resources block runs before the caller receives the return value. Draw where a response can fail relative to the database write. The workload, monitor and deadline in this case are planning assumptions. No live system or Redis configuration is required.

## Check your recommendation

- Name the event you counted and the unit exposed. Separate replies, documents, incidents and staff minutes.
- State the assumptions behind the clean-pilot bound and the repeated-exposure estimate. Explain how the same average can conceal an unsafe deadline.
- Account for every alert and every missed case. Compare all three actions in the same cost units and justify how you treated repeated evidence.
- Preserve the initial recommendation. Name a specific observation that changes it and one that leaves it intact.

Review [rare failures](../../../software-design/operational-risk.html#topic-115), [probability and workload](../../../software-design/engineering-reasoning.html#topic-113), [evidence for a rare target](../../../software-design/quantitative-judgement.html#topic-187) and [recovery deadlines](../../../software-design/choosing-safeguards.html#topic-199).
