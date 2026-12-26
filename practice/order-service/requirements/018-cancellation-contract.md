# 018 — Specify a cancellation cutoff

**Status** ready

> “Just add a Cancel button for five minutes. Support needs a quick answer before the warehouse gets too far.”

Write a proposal that two teams could implement independently. Start with `TODO 018` on the [cancellation sheet](../docs/workshop/018-cancellation-contract.md). It supplies operational constraints, six test cases and one late change. The button and cancellation endpoint are hypothetical. No migration, live order or working packing command is required.

## Check what exists

- [Placement](../src/main/java/dev/learning/orders/service/OrderService.java) reserves the entire quantity. The [initial schema](../src/main/resources/db/migration/V1__create_order_tables.sql) constrains order status. [V6](../src/main/resources/db/migration/V6__workspace_catalog.sql) adds a creation time. Find what must change before a cancellation can be recorded.
- [Packing reads](../src/main/java/dev/learning/orders/packing/JdbcPackingRepository.java) combine the order and optional progress. [Invoice creation](../src/main/java/dev/learning/orders/invoicing/InvoiceService.java) can run through another API instance. Treat the two business actions as competing writers in the proposal.
- The [current contract](../docs/api.md) describes existing operations. Keep each existing fact separate from each proposed guarantee.

## Review the contract

Explain whom cancellation helps and what the person should see when the result is uncertain. Ask a reviewer to apply your rules to the six rows without your help. Then exchange the order of an invoice and a cancellation. The same design must settle both cases, name who enforces the rules and explain how to check the result. Retain one unresolved assumption with an owner.

Useful notes cover [requirements](../../../software-design/requirements-to-contracts.html#topic-26), [decision tables](../../../software-design/requirements-to-contracts.html#topic-33), [handoffs](../../../software-design/data-deployment-process-diagrams.html#topic-23) and [precise technical writing](../../../software-design/technical-writing.html#topic-142).
