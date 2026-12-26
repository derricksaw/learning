# 025 — Recover a supplier correction without reviving an old address

**Status** ready

A warehouse contact changed before a dispatch, but the signed correction arrived later. A restore has brought back yesterday's directory and a historical backfill is waiting to run. Operations wants permission to resume.

Read [the supplier migration](../src/main/resources/db/migration/V9__normalise_suppliers.sql) and [the Inventory projection](../src/main/java/dev/learning/orders/workspace/WorkspaceController.java). Both work with current supplier data. The [recovery worksheet](../docs/workshop/025-supplier-recovery.md) gives you a fictional change register, a restore timeline and competing writes for an extension to that application. Use it at `TODO 025`. No services or live database changes are required. Leave applied migrations intact.

## Your change

- Reconstruct two different views of one dispatch using [effective and recorded time](../../../software-design/correcting-history.html#topic-204). Identify the evidence the current schema lacks. Model a [bounded repair alongside live changes](../../../software-design/correcting-history.html#topic-208).
- Decide whether the restored system can resume. Check both [recovery objectives](../../../production/operating-through-failures.html#topic-79) and the application-level conditions that make a dispatch safe.
- Mark the copies that could expose an obsolete address. Map [who can see each one](../../../production/operational-readiness.html#topic-103), what persists for [audit](../../../software-design/platform-system-design.html#topic-138), and which [retention rule](../../../database/choosing-and-operating-storage.html#topic-62) applies after restoration.

## Review

Give another engineer your worksheet. They should be able to reproduce the original decision, explain the corrected history, identify what changed during the backfill and determine whether dispatch is safe at each milestone. Show the arithmetic behind downtime and possible loss, the rollback point during migration and how replay avoids exposing retired contact details. Separate evidence of a successful restore from checks you would still need to run.
