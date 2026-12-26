# 034 — Rebuild search without exposing a former supplier’s products

**Status** ready

A proposed supplier portal indexes the [Inventory read model](../src/main/java/dev/learning/orders/workspace/WorkspaceController.java). A product can move between suppliers while search is rebuilding. A late snapshot can even arrive after a deletion. The portal may show fewer results during recovery, but must never reveal another supplier's products.

Review [search](../../../software-design/platform-system-design.html#topic-135), [tenant isolation](../../../software-design/platform-system-design.html#topic-136) and [backfills alongside live changes](../../../software-design/correcting-history.html#topic-208).

## Start from the competing changes

Run `python3 scripts/034-catalog.py` from `practice/order-service` with Python 3.10+. No setup is required. The feed is synthetic. Trace products 11 and 22 on paper before calling the projection. The directory has a separate revision sequence for each product. Inventory’s stock version cannot tell you which supplier edit is newer.

Optionally save the local [Inventory response](http://localhost:8080/workspace/inventory) outside the repository and pass `--inventory /path/to/inventory.json`. This loads a clean initial snapshot and uses the actual supplier codes for `--supplier`. Keep the complete response private. The script selects just the fields needed for the rehearsal. The internal replay is only for the operator.

## Design the projection

Open [project](../scripts/034-catalog.py) at TODO 034. Each `Change` is an immutable record. The proposed index must handle repeat, out-of-order and removal events. For this rehearsal all events up to the query cutoff are present. Repeated versions of a product are identical. A removal has no owner.

Return at most three matching product IDs. Treat the supplier argument as a **trusted, already authenticated scope**. Match a literal case-insensitive substring of the current name using Python `casefold()`. An empty query returns no results. Rank an exact match above other matches and break ties by lower product ID. No foreign record may appear or consume a place in the three results.

## Review

- Run with `--decide`, then add `--supplier INK`. Explain the result for both suppliers using the same replay. Try a query containing a literal percent sign.
- Trace a stale snapshot, a transfer and a removal in two arrival orders. Explain why merely checking the owner on each arriving row can disclose a former assignment.
- Now remove the newest transfer from the feed. Draw where the production read path would check current access before showing snippets, counts or cached results. State what happens when that authority is unavailable. Propose a cutover check and a limit on expensive queries per supplier.

This is a local projection exercise. A command-line argument does not authenticate a user. No portal or network access is added.
