# 016 — Trace the supplier email

**Status** ready

Two products show the same email on **Inventory**. A teammate calls it duplicate data. Another suggests switching to API B if the address disappears. Use one field to decide what each claim means.

Open the [supplier trace sheet](../docs/workshop/016-supplier-trace.md) at `TODO 016`. The sheet supplies sample rows and a questionable diagram. Sketch on paper or edit the Mermaid source. You can do this entirely by inspection, independently of the database exercises.

## Build the picture from evidence

1. Start at `supplierEmail` in [the Inventory table](../frontend/src/App.tsx). Follow `request` in [the API client](../frontend/src/api.ts) and the [Compose proxy](../frontend/nginx.conf). Identify what selects the API instance.
2. Read `inventory()` in [WorkspaceController](../src/main/java/dev/learning/orders/workspace/WorkspaceController.java). Match each returned field to the [supplier migration](../src/main/resources/db/migration/V9__normalise_suppliers.sql). A foreign key constrains which supplier codes an inventory row may reference.
3. Use [Compose](../compose.yaml) to check which processes share dependencies. Assume the stack is already running. A startup health check and a database query answer different questions.

Optional read-only check with [Order Lab](../README.md) running on port 5173:

```bash
curl -i http://127.0.0.1:5173/api/a/workspace/inventory
curl -i http://127.0.0.1:5173/api/b/workspace/inventory
```

These are separate requests. Matching responses alone cannot establish a shared database.

## Review the sketch

A reviewer should be able to point from a cell to its source, switch from a logical view to deployed instances, and explain both an isolated failure and a failure shared by the routes. Cite a file for each disputed arrow. Label any runtime evidence separately.

Use [diagram review](../../../software-design/drawing-systems.html#topic-24), [C4 zoom levels](../../../software-design/c4-system-views.html#topic-12), [field flows](../../../software-design/data-deployment-process-diagrams.html#topic-20) and [fault trees](../../../software-design/dependency-diagrams.html#topic-177) if you get stuck.
