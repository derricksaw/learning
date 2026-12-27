# Domain-driven design in Order Lab

[**Follow one order across three business contexts →**](assets/domain-driven-design/walkthrough.html)

<a id="repository-architecture-and-design-patterns"></a>

When Sales accepts three units and the warehouse has packed two, both teams can be right about order 42. Start with [the three meanings of an order](#domain-driven-design-in-fulfillment) to decide who can change each fact. The runtime view below explains how two requests can compete for the same fact.

## Repository and runtime boundaries

Order Lab has two running copies of the same API. Trace a write through each to the first place where they meet. The [design document](../practice/order-service/docs/design.md) describes the deployment.

```mermaid
flowchart LR
    UI["React operations console"] --> Proxy["Vite or Nginx proxy"]
    Proxy --> A["Order Lab API A"]
    Proxy --> B["Order Lab API B"]
    A --> PG[("PostgreSQL")]
    B --> PG
    A --> Redis[("Redis")]
    B --> Redis
```

Both APIs run the same Java application from `practice/order-service/`. The console can route requests to either instance to make cross-process behavior visible. PostgreSQL holds durable business state shared across both instances. Redis coordinates temporary work such as invoice document rendering. Each JVM has its own carrier-call capacity counter.

## Design approaches in Order Lab

| Approach | Where it appears | Why it fits |
|---|---|---|
| Layered architecture | Order controller, service, and JDBC repositories | HTTP handles the transport, the service controls the transaction, and repositories handle SQL. Order placement can reserve stock and insert the order atomically. |
| Feature modules | Packing, shipping, and invoicing packages | Related changes live together. A shipping integration change can stay within the shipping feature when its contract holds. |
| Domain-driven design (DDD) | Packing progress | The packing model names the business operation and owns the transition rule. The Sales order ID and quantity supply the identity and target. |
| Ports and adapters | Carrier gateway and packing repository | A contract gives the caller a stable interface. The shipping use case calls a gateway implemented by the simulator, and the packing use case calls a repository implemented with JDBC. |
| Read projections | Workspace order history and reports | Queries shape data for screens and reports. They can join or aggregate data directly without loading a write model for each row. |

These approaches address different kinds of change. A feature can use a domain model for writes, an adapter for persistence, and a projection for reads. In this application, feature boundaries share a deployment and a database. Extracting a separate service would add a network contract, independent failure modes, and a plan for cross-service consistency.

### Follow an order across the approaches

When a customer orders three units, the order service reserves three units and inserts a placed order in one transaction. A worker later records packing progress through a different endpoint. The packing exercise provides a database lock to serialize competing writes for the order and leaves the progress rule for the learner to implement. The order-history screen uses a read projection optimized for display. A successful order transaction, a valid packing transition, and a useful history query each need different evidence.

## Domain-driven design in Fulfillment

**Order Lab** · [014 — Model packing progress](../practice/order-service/requirements/014-model-packing-progress.md)

An order for three units can be **placed** in Sales, **partially packed** in Fulfillment and **invoiced** in Billing at the same time. A shared `Order.status` would force those independent facts into one field. Domain-driven design (DDD) builds software around the language and rules people use to make business decisions.

![At the same moment, Sales has accepted order 42 for three units, Fulfillment has packed two and Billing has issued an invoice.](assets/domain-driven-design/order-42.svg)

**One more unit gets packed.** Which fact changes? Can the order screen now say “Complete”?

<details>
<summary>Show answer</summary>

Fulfillment records a packed total of three and can say **Packing complete**. Sales still has an order for three units. Billing still has an issued invoice. Nothing in that scan proves payment or shipment. On a shared screen, name the step that finished.

Try the same distinction with [a booking and a visit](technical-modelling-fundamentals.html#topic-04). Which fact changes when a member arrives late?

</details>

### Strategic design

Start with a concrete conversation with domain experts. Ask what “complete” means, who can declare it and what happens when the work only partly succeeds. Write those examples in the **ubiquitous language**, the shared vocabulary used in conversations, tests and code within a bounded context.

```mermaid
flowchart LR
    S["Sales<br/>Placed order and ordered quantity"]
    F["Fulfillment<br/>Packing order and packed quantity"]
    B["Billing<br/>Invoice and amount due"]
    S -->|"Order ID and ordered quantity"| F
    S -->|"Order ID and billable facts"| B
```

A **bounded context** identifies where a model and its vocabulary apply. The diagram is a **context map**. Each arrow identifies data flowing across a relationship. Sales owns the order quantity. Fulfillment translates that fact into its packing target and owns packing progress. Sharing an ID lets teams reconcile records while each keeps its own meaning of progress. In a modular monolith these boundaries can be module APIs or adapters. Separate deployments add failure handling and independent release choices.

A **subdomain** is a part of the business problem. A core subdomain differentiates the business, a supporting subdomain serves it with organization-specific behavior and a generic subdomain can often use an existing solution. Packing could be core for a warehouse automation vendor and supporting for a retailer. Use that distinction to decide where close collaboration and custom modeling justify their cost. A bounded context is a boundary you design in the solution.

Cross-context relationships also need ownership. A customer–supplier relationship makes downstream needs part of upstream planning. A published language gives partners an explicit data contract. An anti-corruption layer translates foreign fields or meanings into the local model, such as converting a carrier's generic status codes into fulfillment outcomes. See [Eric Evans’s DDD Reference](https://www.domainlanguage.com/ddd/reference/).

### Tactical patterns

An **invariant** is a rule that must hold after a successful change. For packing, the recorded total stays between zero and the ordered quantity. It can advance, and submitting the same total again has the same effect. A correction would need its own business policy.

| Pattern | Role | Packing example |
|---|---|---|
| Entity | Has stable identity as its state changes | The packing order for order 42 |
| Value object | Describes a value by its attributes, usually immutably | A quantity with a unit of measure |
| Aggregate and root | Defines a consistency boundary and the entry point for changes | A packing order controls how its packed total advances |
| Repository | Loads and saves roots through a domain-facing contract | Load packing order 42 and persist its resulting state |
| Factory | Encapsulates creation when valid initialization needs several steps | Open a packing order with the accepted ordered quantity and zero progress |
| Domain service | Expresses a business decision that has no natural home on an entity or value object | Choose eligible packages for a group of items under packing rules |
| Domain event | Records a business fact in past tense | Packing Completed, emitted upon reaching the target if another context needs it |

Keep aggregates small enough to change independently. For example, including every order in a warehouse aggregate would make unrelated packing requests compete for the same write boundary. Other contexts can react to a committed packing-completion event. If delivery must survive process failure, persist the event with the state change using an [outbox](reliable-asynchronous-operations.md#topic-72) and make its consumer safe to retry.

### Ports and adapters in the packing module

DDD helps decide what the model means and where rules belong. **Ports and adapters** gives the model and its use cases a way to work with HTTP and storage. Read these arrows as source-code dependencies.

```mermaid
flowchart LR
    HTTP["HTTP controller"] --> UC["Record packing use case"]
    UC --> DOMAIN["Packing order aggregate"]
    UC --> PORT["Packing repository port"]
    JDBC["JDBC adapter"] --> PORT
    JDBC --> DOMAIN
```

The controller translates an HTTP request into a use-case call and maps failures to HTTP responses. The application service coordinates loading, invoking the model and saving within a transaction. The aggregate decides whether a transition is allowed. The JDBC adapter implements the repository contract and handles rows and locking. At runtime the use case calls the JDBC adapter through the port because wiring supplies that implementation. See [Alistair Cockburn’s original ports-and-adapters article](https://alistair.cockburn.us/hexagonal-architecture).

A layered application can give the same domain model its own layer. Hexagonal architecture emphasizes the boundary between business logic and outside technology. A modular monolith can use either organization inside its modules. For a simple list or lookup, a direct read query returning a DTO often suffices. Reach for a behavioral model where business rules change or several entry points need to enforce the same decision. Compare [the direction of a call with the direction of a source dependency](separation-of-concerns-coupling-and-cohesion.md#topic-39).

### Follow a packing command under contention

Order 42 needs three units packed. The command carries an absolute total, so a retry of “record 2” cannot add another two units.

| Step | Requested total | Stored total before | Result |
|---|---:|---:|---|
| First scan update | 2 | 0 | Store 2 |
| Same update retried | 2 | 2 | Keep 2 |
| Final scan update | 3 | 2 | Store 3, packing complete |
| Delayed scan update | 2 | 3 | Reject and keep 3 |

Two requests can both read 0 and each look valid. If 3 commits first and 2 then writes its stale decision, the total regresses. The aggregate protects the decision for the snapshot it receives. The application and storage must protect the read–decide–write sequence.

The lab uses PostgreSQL Read Committed. Lock the existing Sales order row, even on the first update when no packing row exists. **After acquiring the lock**, read packing progress in a separate statement. It gets a fresh snapshot that includes the previous holder’s commit. A transaction-wide snapshot can miss the change even after waiting. [Trace the two sessions](../database/consistency-and-recovery.html#topic-58). Keep the lock through commit and use the same protocol for every packing writer.

This serialises requests for the same order and couples packing updates to Sales writes on that row. A separate production packing store could instead create a packing record when it accepts the Sales order and use a version check on that record. Compare [two writers competing for the same transition](state-machines-and-business-workflows.md#resolve-concurrent-decisions).

To verify the design, submit 2, retry 2, submit 3, then submit 2 again and read the saved result. For concurrent commands, try both lock acquisition orders. Either both writes succeed in ascending order or the lower request sees the higher stored total and fails. The final total should be 3 in both cases.

## Check your understanding

1. Two API instances share one PostgreSQL database. Why can each instance allow two active carrier calls while the fleet can make four?

   <details>
   <summary>Show answer</summary>

   Each JVM owns a separate capacity counter. Atomic updates serialize claims against that counter only. A fleet-wide limit would need shared coordination or an upstream quota.

   </details>

2. Where would you put a change to the order-history columns, a rule that rejects a packing transition, and a change to the carrier protocol?

   <details>
   <summary>Show answer</summary>

   Change the history projection and its consumers for display fields, the packing aggregate for the business rule, and the carrier adapter for the protocol. These changes touch different contracts. The order-history query tests should assert the resulting fields, a domain review should trace valid and rejected transitions, and an adapter check should inspect the request and response mapping.

   </details>

3. Two stations each report “1 packed” for order 42. Draw two histories that would give different correct totals. Can a lock decide which one happened?

   <details>
   <summary>Show answer</summary>

   | History | Meaning of the second 1 | Packed total |
   |---|---|---:|
   | A report of the order total is retried | Still one unit in the whole order | 1 |
   | Two stations each pack a different unit | One more distinct unit | 2 |

   A lock can put the messages in order, but both histories still read `1, 1`. Ask the warehouse what the scanner measures. One trusted order-wide count suits the lab’s absolute-total command. Independent stations need a different contract. For example, identify each physical unit and record its first packing for this order once, checking the order limit in the same transaction. A repeat scan then carries evidence of which unit was already counted.

   If the same unit can be unpacked and packed again, decide how to record that correction before treating every repeated unit ID as a duplicate.

   </details>

4. Two workers load the same packing total and choose different updates. Where does each part of the protection live?

   <details>
   <summary>Show answer</summary>

   The root protects rules for the state it sees. A lock held through commit or a conditional write using the loaded version prevents an older decision from overwriting a newer one. In the lock approach the second worker loads after waiting. In the version approach a failed write needs a fresh read and a new domain decision.

   </details>

5. A reporting screen needs only the current packing totals for 100 orders. What would you build?

   <details>
   <summary>Show answer</summary>

   Use a bounded read query and return a projection. Loading 100 behavioral models adds work when there is no transition to evaluate. Keep writes routed through the aggregate and its consistency mechanism.

   </details>

## Practice

Start with [001 — Place orders without overselling](../practice/order-service/requirements/001-place-orders.md) for layers and transaction ownership. Use [003 — Protect carrier calls with local CAS capacity](../practice/order-service/requirements/003-claim-local-capacity.md) to trace a gateway call and its per-instance limit. For tactical DDD and persistence boundaries, use [014 — Model packing progress](../practice/order-service/requirements/014-model-packing-progress.md) and trace the command from HTTP through the aggregate to PostgreSQL.
