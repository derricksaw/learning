# 020 · Who upgrades first?

[Exercise and source links](../../requirements/020-supplier-cutover.md) · Fictional proposal built on the existing supplier read

## Expose the release cycle

Today the order API reads inventory and supplier data in one database. For this exercise Purchasing proposes a separate Directory service with its own storage. Existing consoles must keep receiving `supplierCode`, `supplierName` and `supplierEmail`. During a Directory outage Purchasing permits a last-known contact for up to 10 minutes if it is visibly marked stale. Decide how older consoles should behave if the mark cannot be shown.

Each team describes a condition that must hold **before activation**. Assume neither v2 capability is active initially and releases must be independent.

- **Inventory v2** requires Directory v2 to serve a versioned contact for each supplier code.
- **Directory v2** requires Inventory v2 to validate supplier codes referenced by products before contact changes are enabled.
- **Console v2** requires Inventory v2 to provide freshness metadata. It has no direct dependency on Directory.

Sketch the three releases in 30 seconds. Then fill the matrix. Each row names the dependent and each column a direct prerequisite. Use `1` or `0`. Pick a delayed column and say which releases it blocks directly.

<!-- TODO 020: Complete the matrix, circle the release group and change one activation condition to permit a safe first release. -->

| Needs → | Inventory v2 | Directory v2 | Console v2 |
|---|---|---|---|
| Inventory v2 | — | ? | ? |
| Directory v2 | ? | — | ? |
| Console v2 | ? | ? | — |

## Plan a reversible handover

Compare a supplier module inside the existing API with the proposed service. Account for independent releases, the existing join, outage behaviour and the cost of running two services. An engineer suggests that both writers update the original `supplier` table indefinitely. Explain the pressure this relieves and which release dependency could return.

<!-- TODO 020: Write a short decision record with the alternative, chosen boundary, consequence and reopening condition. -->

Even if you defer extraction, show how a later rehearsal could work. Add rows as needed. Make one choice per phase about which writer can settle a disputed contact. Specify the comparison that must pass before readers switch. State when simply switching readers back could lose a newer value.

<!-- TODO 020: Fill the intermediate states, compatibility checks and recovery actions. -->

| Phase | Authority for changes | What the old console reads | Safe action if a comparison fails |
|---|---|---|---|
| Before | ? | ? | ? |
| Side-by-side comparison | ? | ? | ? |
| After switch | ? | ? | ? |

A proposed event feed sends `SupplierContactChanged(NEST, revision, email)` to Inventory and to an independent purchasing audit consumer. Each event contains the full new address. Revisions start at 1 and rise by one per supplier. Inventory receives **8, 7, 8** after holding revision 6. The audit consumer receives **7, 8**. Contrast this with `ChangeSupplierContact`, a request that may be refused. Trace each consumer’s obligation if one needs current state and the other must account for every change.

<!-- TODO 020: Identify the fact, the command, the gap and the effect of replay on each consumer. -->

## Test the rehearsal window

Start at **09:00** with the compatibility change already in place. The rehearsal must finish by **09:45**. Each task runs once without interruption. A named operator is busy for the full duration of the task. Automated work needs no operator.

| Task | Minutes | Requires | Operator |
|---|---|---|---|
| A · Copy directory snapshot | 12 | — | Automated |
| B · Verify contact parity | 14 | A | Jo |
| C · Rehearse old console | 10 | A | Jo |
| D · Exercise event catch-up | 6 | B | Automated |
| E · Sign off | 5 | C and D | Lee |

<!-- TODO 020: Draw the earliest schedule with separate operators for B and C. Mark the longest dependency chain and each branch’s slack. -->

Now Jo must handle both B and C. Try both orders. Show start and finish times, identify any overlap with automated work and decide whether another operator is worth requesting. Change only C to 15 minutes and revisit the deadline.

<!-- TODO 020: Record both staffed schedules, the revised finish and an explicit go or defer decision. -->
