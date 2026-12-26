# 020 — Plan a supplier cutover

**Status** ready

Purchasing wants to update supplier contacts without waiting for the entire order API to deploy. A proposed Directory service needs Inventory to change first. Inventory’s team says the reverse. Can you give either team a safe first release?

Start at `TODO 020` on the [cutover sheet](../docs/workshop/020-supplier-cutover.md). It contains the compatibility claims, an out-of-order delivery and a rehearsal schedule. This is a decision record and planning exercise. No new service or database migration is needed.

## Establish the starting point

Check [V9](../src/main/resources/db/migration/V9__normalise_suppliers.sql) and `inventory()` in [WorkspaceController](../src/main/java/dev/learning/orders/workspace/WorkspaceController.java). Confirm which application reads supplier data and what the browser expects in [Item](../frontend/src/api.ts). Treat all new writers, messages and deployment tasks in the sheet as proposals.

## Review the plan

Have another engineer pick any intermediate release. They should be able to name who writes the contact, what customers of the old contract see, what happens if Directory goes offline and which action is safe to undo. Challenge your timing twice, first with independent staff and again with the named operator. Keep the answer to “can we schedule it?” separate from “should we extract it?”

Helpful notes cover [service boundaries](../../../software-design/architecture-evolution.html#topic-45), [migration](../../../software-design/platform-system-design.html#topic-139), [release cycles](../../../software-design/dependency-diagrams.html#topic-174) and [decision records](../../../software-design/technical-writing.html#topic-143).
