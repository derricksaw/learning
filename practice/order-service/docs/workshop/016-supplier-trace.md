# 016 · Where did this address come from?

[Exercise and source links](../../requirements/016-supplier-trace.md) · Read-only drawing task

## Redline the handover

A departing engineer left this **unverified** sketch. Treat every arrow as a claim. Draw a line through each claim the code contradicts. Underline any part where you need more evidence.

```mermaid
flowchart LR
    U["Operator"] -->|"opens"| UI["Inventory"]
    UI -->|"chooses fastest"| API["API A or B"]
    API -->|"gets contact"| R["Redis"]
    UI -->|"queries stock"| DB["Database per API"]
    %% TODO 016: Replace the disputed links and redraw the two views below.
```

**First pass.** Start with the operator, the goal and one system boundary. Is a supplier actually contacted during this read? Now open the boundary on a second sheet. Arrange the running applications and stores from caller to source, use verbs and protocols on arrows and separate the outward request from the data coming back. Keep instance names for the deployment sketch below.

## Trace one value

These are illustrative rows from two relations. Other columns are omitted.

| Product ID | Supplier code |
|---|---|
| 41 | NEST |
| 42 | NEST |

| Code | Name | Email |
|---|---|---|
| NEST | Nest Paper | orders@nest.example |
| OAK | Oak Print | desk@oak.example |

<!-- TODO 016: Add keys and cardinality, then follow the NEST address into the browser. -->

Draw only the relevant entities. Mark keys, the optional end and the many end. Point to the stored value that can explain both displayed cells. Trace its field names to the browser. Mark where the contact leaves the server and one place where you would avoid copying it into diagnostics.

**Change one fact.** An administrator updates the NEST address. Can this schema alone tell you which address was on screen yesterday? Give a reason that refers to a specific row.

## Switch the question

“Can we still retrieve the address if A fails?” Draw the physical routes from an already loaded browser through the Compose proxy. Treat the browser and host as healthy. Consider failures of just the proxy, API A, API B or PostgreSQL. The operator can select either route. The outcome here is a fresh successful inventory HTTP response.

<!-- TODO 016: Add instance names, a fault tree for both routes failing and the smallest failure sets. -->

Use **OR** where one failure suffices and **AND** where several must coincide. Circle all the smallest ways to lose both routes. Explain what selecting B achieves in each.

**Final interruption.** The inventory request succeeded, but the summary request failed. Will the console install the new stock rows? Inspect `refresh` in `App.tsx`. `Promise.all` waits for every input to succeed and rejects when an input rejects. End your walkthrough by pointing to the exact boundary where “retrieved” and “displayed” can differ.

<!-- TODO 016: Record the answer and the evidence you would ask the operator to collect. -->
