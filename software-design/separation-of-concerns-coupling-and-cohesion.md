# Separation of concerns, coupling, and cohesion

[**Change a rule, trace its callers and redraw the boundary →**](assets/separation-of-concerns-coupling-and-cohesion/walkthrough.html)

**Give each decision a clear owner, keep related work together, and limit what collaborators need to know.** These ideas apply to functions, classes, modules, and services; the Java examples below are illustrative.

## One system, four questions

Think of a restaurant: the waiter submits an order; the kitchen decides how to prepare it. The useful boundary is the order ticket, not the physical distance between the workers.

```mermaid
flowchart LR
    W["Waiter<br/>Owns order taking"] -->|Order ticket| API["prepareOrder<br/>Visible contract"]
    subgraph K["Kitchen boundary: owns meal preparation"]
        API --> P[Prepare ingredients]
        P --> C[Cook]
        C --> Q[Check and plate]
    end
    Q -->|Prepared meal| W
    classDef contract fill:#eff6ff,stroke:#2563eb,color:#0f172a
    class API contract
```

Read the diagram at two scales: **inside the kitchen**, the steps share a purpose; **across the boundary**, the waiter requests an outcome without managing equipment.

| Concept | Question to ask | Restaurant mapping | Software mapping |
|---|---|---|---|
| Separation of concerns | Who owns this decision? | Kitchen prepares; cashier takes payment | Pricing owns discount rules; persistence owns storage details |
| Cohesion | Why do these things belong together? | Preparation, cooking, and plating make a meal | Subtotal, discounts, and rounding determine a price |
| Coupling | What must one part know about another? | Waiter knows the menu and order contract | Caller depends on inputs, results, errors, and timing |
| Abstraction | What is visible, and what is hidden? | Order ticket hides pans and stove controls | `calculateTotal` hides calculation steps |

A **concern** is an aspect of the problem; a **responsibility** gives behavior or a decision an owner. Dijkstra describes examining concerns separately while remembering their relationships. The diagram is a teaching analogy: software boundaries may also share memory, fail together, or run over a network. [Dijkstra’s original discussion](https://www.cs.utexas.edu/~EWD/transcriptions/EWD04xx/EWD447.html)

<a id="topic-36"></a>

## Cohesion: zoom inside the boundary

**Order Lab** · [019 — Replace the demo carrier](../practice/order-service/requirements/019-carrier-boundary.md)

Trace two changes through the same feature. A new discount rate tests which calculations belong together. A replacement email provider tests which outside details have leaked in. Look for the decisions that change together and who else must learn about each change.

![A 10% discount on RM100 leaves RM90. At 15% it leaves RM85. The receipt layout stays the same.](assets/separation-of-concerns-coupling-and-cohesion/pricing-owner.svg)

Where should a receipt get its total after the discount changes? · [SVG source](assets/separation-of-concerns-coupling-and-cohesion/pricing-owner.svg)

<details>
<summary>Show answer</summary>

Use the total established by the pricing decision for that order. The template can render a new amount without learning either rate. Recomputing the discount in the receipt creates a second owner of the rule.

</details>

A class is cohesive when its behavior and data serve one meaningful purpose. Compare a miscellaneous utility class with a pricing policy:

```mermaid
flowchart TB
    subgraph LOW["Lower cohesion: ApplicationUtils"]
        U1[Calculate price]
        U2[Format email]
        U3[Build SQL]
        U4[Parse HTTP header]
    end
    subgraph HIGH["Higher cohesion: PricingPolicy"]
        T[Calculate total] --> S[Calculate subtotal]
        T --> D[Determine discount]
        T --> R[Round amount]
    end
    classDef mixed fill:#fff7ed,stroke:#c2410c,color:#0f172a
    classDef related fill:#eff6ff,stroke:#2563eb,color:#0f172a
    class U1,U2,U3,U4 mixed
    class T,S,D,R related
```

The arrows on the right show internal calls. The reason those methods belong together is the pricing rule, not the number of arrows. Cohesive methods need not call each other or use every field.

### Follow one price calculation

For two RM50 items and a 10% premium discount:

```mermaid
flowchart LR
    I["2 × RM50<br/>Premium customer"] --> S["Subtotal<br/>RM100.00"]
    S --> D["Discount<br/>RM10.00"]
    D --> N["Subtract discount<br/>RM90.00"]
    N --> R["Round to 2 decimals<br/>RM90.00"]
```

The RM100 example hides a decision. The receipt team wants to show discounted line prices. For **two separate RM0.05 lines**, take 10% off and round to the nearest sen, with halves rounded up. Predict the sum if the receipt rounds each discounted line. What does checkout charge if it rounds only the discounted basket?

<details>
<summary>Show answer</summary>

| Rounding point | Calculation | Result |
|---|---|---:|
| Each line | RM0.045 rounds to RM0.05 twice | RM0.10 |
| Whole basket | RM0.10 × 0.90 | RM0.09 |

Both teams used the same rate and rounding mode. They disagreed on **when** rounding happens. If checkout promises basket pricing, pricing can allocate RM0.05 and RM0.04 to the lines using an agreed tie-breaker. Save those amounts for the receipt and any later refund.

If each line must sell independently at its displayed rounded price, charge the sum of those prices instead. Ask for a two-line receipt and a one-line return to settle which rule applies. Formatting can stay in the template in either case.

</details>

The Java example uses basket rounding. A rate change belongs to pricing. A layout change has a different owner.

<details>
<summary>Expand Java example: one owner for the pricing sequence</summary>

Illustrative code; imports are omitted. `OrderItem` exposes `unitPrice()` and `quantity()`. Discount and rounding choices are example business rules.

```java
class PricingPolicy {
    BigDecimal calculateTotal(
            List<OrderItem> items, boolean premiumCustomer) {
        BigDecimal subtotal = calculateSubtotal(items);
        BigDecimal discount = calculateDiscount(subtotal, premiumCustomer);
        return subtotal.subtract(discount)
                       .setScale(2, RoundingMode.HALF_UP);
    }

    private BigDecimal calculateSubtotal(List<OrderItem> items) {
        return items.stream()
            .map(item -> item.unitPrice()
                .multiply(BigDecimal.valueOf(item.quantity())))
            .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private BigDecimal calculateDiscount(
            BigDecimal subtotal, boolean premiumCustomer) {
        return premiumCustomer
            ? subtotal.multiply(new BigDecimal("0.10"))
            : BigDecimal.ZERO;
    }
}
```

</details>

Grouping behavior with the state it protects also helps: `order.cancel()` can check allowed status transitions, instead of callers independently setting fields and reconstructing cancellation rules. Sharing a database table alone does not establish cohesion.

| Clue | What to inspect before splitting |
|---|---|
| Methods use unrelated subsets of fields | Are several concepts mixed together? |
| A name such as `ApplicationUtils` accepts any new helper | Does the component have a clear purpose? |
| One rule is copied across controllers and services | Where should the authoritative decision live? |

These are review clues. High cohesion does not require one method per class, tiny classes, or independence from external data.

## Abstraction: expose the outcome, own the steps

A caller should be able to ask for a total without reconstructing the pricing algorithm:

```mermaid
flowchart TB
    subgraph SCATTERED["Scattered ownership"]
        A[Caller A] --> S1[Coordinate subtotal, discount, rounding]
        B[Caller B] --> S2[Repeat the same coordination]
    end
    subgraph OWNED["One pricing owner"]
        C[Caller A] --> API[calculateTotal]
        D[Caller B] --> API
        API --> P[PricingPolicy owns the sequence]
    end
```

If every caller must call subtotal, discount, and rounding interfaces in the right order, the abstraction still exposes too much coordination. Those collaborators can be separate internally when their rules vary independently; `PricingPolicy` owns their sequence.

**Cohesion explains why the steps belong together. Abstraction explains what the caller sees.** A concrete class can provide a useful abstraction; adding interfaces alone does not improve it.

## Coupling: trace what crosses the boundary

Coupling is dependence between parts. Collaboration requires some coupling; the useful question is how much knowledge and change must cross a boundary. Fowler emphasizes dependency relationships and how changes propagate. [Reducing Coupling](https://martinfowler.com/ieeeSoftware/coupling.pdf)

<a id="topic-38"></a>

### Replace an email provider

**Order Lab** · [019 — Replace the demo carrier](../practice/order-service/requirements/019-carrier-boundary.md)

**Information hiding** starts by picking a design decision likely to change. Write down what must remain true for callers if that decision changes. The email template identifier can stay private. The meaning of a successful send cannot, because it determines whether checkout should try again.

Suppose provider A returns a tracking ID when it accepts a message. Provider B confirms acceptance but issues its tracking ID later. Both can satisfy a contract promising acceptance. A caller that immediately needs a provider tracking ID cannot use B unchanged. Inventing a tracking ID would hide a difference the caller needs to know.

![Provider A returns an ID at acceptance. B issues it later. Both can promise acceptance.](assets/separation-of-concerns-coupling-and-cohesion/acceptance-and-id.svg)

Which caller would break if the implementation switched to B? · [SVG source](assets/separation-of-concerns-coupling-and-cohesion/acceptance-and-id.svg)

<details>
<summary>Show answer</summary>

A caller building an immediate tracking link needs the provider ID now. A caller that only records acceptance can continue. If delayed tracking is acceptable, expose the pending state and a way to resolve it.

</details>

```mermaid
flowchart LR
    subgraph BEFORE["Before: provider details leak"]
        direction TB
        O1[Order service] --> V1[Vendor request and response types]
        O1 --> T1[Vendor template ID]
        O1 --> S1[Vendor status codes]
    end
    subgraph AFTER["After: business contract"]
        direction TB
        O2[Order service] -->|sendConfirmation| N[OrderNotifications]
        A[Provider adapter] -.->|implements| N
        A --> V2[Vendor request, template, status]
    end
    classDef detail fill:#fff7ed,stroke:#c2410c,color:#0f172a
    classDef contract fill:#eff6ff,stroke:#2563eb,color:#0f172a
    class V1,T1,S1,V2 detail
    class N contract
    BEFORE ~~~ AFTER
```

Solid arrows show code dependencies; the dotted arrow shows implementation of a contract. At runtime, the configured adapter performs the send. A provider replacement can now stay inside the adapter **if the business contract remains valid**.

| Replacement detail | Before | After |
|---|---|---|
| Request format or template ID | Edit order service | Edit provider adapter |
| Provider’s accepted-status value | Order service interprets it | Adapter maps it to contract behavior |
| New business requirement: delivery receipt | Change callers and provider integration as needed | Contract may legitimately need to change |

Moving the vendor calls into another file is insufficient if the interface still exposes `VendorRequest` and `VendorResponse`.

<details>
<summary>Expand Java comparison: leaked types versus a business contract</summary>

Before: order code knows the vendor’s format and status vocabulary. Supporting types are illustrative.

```java
void notifyCustomer(Order order) {
    VendorEmailRequest request = new VendorEmailRequest();
    request.setTemplateId("template-order-123");
    request.setRecipient(order.customerEmail());
    request.setVariable("order_id", order.id());

    VendorEmailResponse response = vendorClient.send(request);
    if (!"accepted".equals(response.status())) {
        throw new IllegalStateException("Email rejected");
    }
}
```

After: the caller supplies business data; the implementation owns vendor translation.

```java
record OrderConfirmation(String orderId, String recipient) {}

interface OrderNotifications {
    void sendConfirmation(OrderConfirmation confirmation);
}

// Inside an order service with an injected OrderNotifications dependency:
void notifyCustomer(Order order) {
    notifications.sendConfirmation(
        new OrderConfirmation(order.id(), order.customerEmail())
    );
}
```

The adapter constructs the vendor request and interprets the response. The contract must still define errors and what “send” promises: acceptance by a provider is not proof of delivery to an inbox.

</details>

### A narrow interface still has dependencies

| Kind of coupling | Example | What can still go wrong? |
|---|---|---|
| Public contract | `sendConfirmation(confirmation)` | A signature or meaning changes |
| Representation | Caller reads a vendor field | Provider changes leak outward |
| Shared mutable state | Several components update a global map | Hidden participants affect behavior |
| Execution order | Initialize, authenticate, then send | A caller uses the wrong sequence |
| Availability | Checkout waits for notification | Provider outage interrupts checkout |
| Shared interpretation | Two components copy a status rule | Their interpretations drift |

One dependency can expose a large internal model. Many narrow dependencies can still impose difficult timing or failure requirements. Import count alone does not measure coupling.

A queue can reduce a synchronous availability dependency, but introduces message contracts, delivery semantics, and ordering decisions. Changing a code dependency does not automatically change runtime failure behavior.

<a id="topic-37"></a>

## Put the boundaries together: order placement

**Order Lab** · [019 — Replace the demo carrier](../practice/order-service/requirements/019-carrier-boundary.md)

A single handler that parses HTTP, computes discounts, builds SQL, and assembles vendor requests mixes four sources of change. Give each change an owner.

```mermaid
flowchart TD
    C["Order controller<br/>HTTP mapping"] --> S["Order service<br/>Coordinate placement"]
    S --> P["PricingPolicy<br/>Pricing rules"]
    S --> R["OrderRepository<br/>Persistence contract"]
    S --> N["OrderNotifications<br/>Notification contract"]
    RI[SQL implementation] -.->|implements| R
    NI[Provider adapter] -.->|implements| N
    classDef contract fill:#eff6ff,stroke:#2563eb,color:#0f172a
    class R,N contract
```

Solid arrows identify collaborators used by the coordinator; dotted arrows identify implementations. These are code relationships, not a guarantee about runtime ordering or transaction scope. The service coordinates pricing, saving and a notification attempt. The drawing leaves open when the save commits.

<details>
<summary>Trace the illustrative Java coordinator</summary>

```java
// Illustrative coordination; supporting types are omitted.
public Order placeOrder(OrderRequest request) {
    Money total = pricing.calculate(request.items());
    Order order = repository.save(
        Order.create(request.items(), total)
    );
    notifications.sendConfirmation(order);
    return order;
}
```

The simplified notification signature passes a whole order. The earlier `OrderConfirmation` contract keeps the required input narrower.

</details>

| Change to trace | Main owner | Sign that a boundary leaks |
|---|---|---|
| HTTP response fields | Controller/mapping | Pricing formats HTTP responses |
| Discount eligibility | Pricing | Several controllers implement the same rule |
| Storage representation | Repository implementation | Service builds database-specific queries |
| Email provider | Provider adapter | Order logic checks vendor status codes |

If a discount now needs customer history, coordination may legitimately change to supply it. Boundaries contain unnecessary propagation, not every propagation.

For example, premium customers now receive 15% only after five completed purchases. The customer records component supplies the completed count. The coordinator passes that fact to pricing. Pricing compares the count with five and applies the rate. For RM100 of items, checking customers with four and five purchases should produce RM100 and RM85 respectively, assuming no other discounts. Try the same inputs through both the website and the staff tool. A threshold buried in a controller or a database query would give the rule another place to drift.

### Walk through a partial failure

![When a notification times out, check whether the order committed before choosing what to recover.](assets/separation-of-concerns-coupling-and-cohesion/order-or-notification.svg)

Should the notification adapter decide whether to repeat order placement? · [SVG source](assets/separation-of-concerns-coupling-and-cohesion/order-or-notification.svg)

<details>
<summary>Show answer</summary>

No. The use case owns the acceptance policy. If the order committed, resolve notification status under its own identity. On an abort, first check whether any external effect escaped. If the commit result is unknown, resolve that before repeating work.

</details>

```mermaid
sequenceDiagram
    participant C as Caller
    participant S as Order service
    participant DB as Repository / database
    participant N as Notification provider
    C->>S: Place order with request ID
    S->>DB: Save order
    DB-->>S: Saved
    S->>N: Send confirmation
    N-->>S: Timeout or rejection
    S-->>C: Failure under a fail-request policy
    Note over C,DB: A retry can duplicate an order if the original persisted
```

“Saved” is not proof of commit. The result depends on the transaction boundary and failure policy. Decide whether to fail the request, persist notification intent, retry delivery, and recognize duplicate requests. Class separation does not settle these decisions; the application/use-case boundary must coordinate them with persistence and delivery components. See [transactions, idempotency, and outbox delivery](../java/database-transactions-and-spring-transactional.md#6-failures-retries-and-external-systems).

<a id="topic-39"></a>

## Dependency management across modules

**Order Lab** · [019 — Replace the demo carrier](../practice/order-service/requirements/019-carrier-boundary.md)

A **source dependency** exists when code needs another component’s types or declarations to build. A **runtime call** is an action taken during execution. Draw these separately. The two pictures can point in different directions.

Imagine two packages. `customers` offers a savings preview and owns completed purchase counts. `pricing` owns discount eligibility. The preview calls pricing, and pricing imports the concrete customer store to fetch the count. Each package now needs the other to build. A single request can finish normally despite this source cycle.

![The adapter imports the pricing port, while the running policy calls the adapter through that port.](assets/separation-of-concerns-coupling-and-cohesion/source-versus-call.svg)

Can the policy call a customer adapter it never imports? · [SVG source](assets/separation-of-concerns-coupling-and-cohesion/source-versus-call.svg)

<details>
<summary>Show answer</summary>

Yes. The application supplies an adapter that implements the pricing contract. At build time pricing knows its own interface. At runtime the supplied object answers the call.

</details>

| View | Before | After |
|---|---|---|
| Source, preview | `customers` → `pricing` | `customers` → `pricing` |
| Source, count lookup | `pricing` → `customers` | Customer adapter → `pricing.PurchaseCounts` |
| Runtime | Preview → policy → customer store | Preview → policy → customer adapter → customer store |

Give pricing a small contract named `PurchaseCounts`. It accepts a member ID and returns the completed count as of the agreed cutoff. An adapter in `customers` implements this contract using its private store. The application supplies that adapter when constructing the policy. Keep the member ID in a representation the contract can use without importing customer internals. Pricing can now build without the customer package. The adapter must read the count directly, since calling the preview again would create recursion at runtime.

If the preview already has a trustworthy count, a simpler repair passes it into pricing as a value. Either way, pricing still owns the five-purchase test. Choose a lookup when a decision needs facts that callers cannot reliably provide. Account for the cost and failure of that lookup. A timeout means the count is unknown, so silently substituting zero could overcharge the customer.

**Check both pictures.** Build pricing alone and run its four- and five-purchase cases. Then exercise the actual preview with a delayed customer store. The first check can reveal an import leak. The second can reveal a wait that still exists after the source cycle is gone.

## Choose boundaries by change and rules

| Cohesion inside | Coupling outside | Interpretation |
|---|---|---|
| High | Low | Focused purpose; limited external knowledge |
| High | High | Focused purpose; sensitive to collaborator details |
| Low | Low | Isolated collection of unrelated behavior |
| Low | High | Mixed responsibilities and broad dependencies |

These are qualitative observations, not scores. Scope matters: an orders module can be cohesive as a business capability while containing distinct HTTP, pricing, and persistence components.

| Decision | Useful test | Cost to consider |
|---|---|---|
| Split a component | Do its decisions vary independently? | More contracts, mapping, and navigation |
| Keep behavior together | Does it protect one rule or invariant? | Larger components need clear internal structure |
| Share an abstraction | Is this the same business rule, not just similar code? | Unrelated features may become coupled |
| Introduce an interface | Which meaningful detail does it hide? | A pass-through abstraction may add little |
| Move to a service | Is a network boundary justified? | Shared schemas, coordinated releases, latency, and failures |

Technical layers and feature modules can coexist: an orders module may contain its own controller, rules, and adapter. Neither folder structure nor moving code into separate files establishes good boundaries by itself.

To review a real feature, trace one likely change, inspect what crosses each boundary, and make the smallest refactoring that gives a decision a clear owner. Verify behavior: pricing should be exercisable without HTTP or a database; an adapter can be checked independently of order rules. Mockability is useful evidence, not proof of good design.

Tracing crosses many boundaries. AOP can express surrounding behavior separately; see [request lifecycle and tracing](../production/production-request-lifecycle.md) and [Java agents](../java/java-agents.md) for instrumentation context. These design principles do not require a framework.

## Check your understanding

1. A PricingPolicy has six related methods and reads a customer component’s database tables directly. Is its cohesion low?

   <details>
   <summary>Show answer</summary>

   Not necessarily. It may have high cohesion because its methods serve pricing, while having tight coupling to the customer component’s internal representation. Supplying the customer tier through a suitable contract can reduce that knowledge dependency.

   These are two separate measurements of the boundary. Internally, subtotal, discounts, and rounding all contribute to the price. Externally, reading another component’s table names and columns exposes pricing to storage changes. Changing that dependency can improve coupling while leaving the pricing methods and their shared purpose intact.

   </details>

1. You move vendor calls into an interface that takes VendorRequest. What improved, and what still leaks?

   <details>
   <summary>Show answer</summary>

   Implementation location changed, but the caller still depends on vendor types. A useful business contract also hides provider representation and defines outcomes, errors, and timing. It cannot erase every dependency.

   For example, changing providers may replace the recipient field or template identifier in VendorRequest. If order code still constructs that type, it must change too. A business input such as OrderConfirmation lets the adapter perform that translation. Callers still need to know whether sending blocks, which failures are possible, and what success means.

   </details>

1. Why can three tiny pricing interfaces make changes harder than one concrete PricingPolicy?

   <details>
   <summary>Show answer</summary>

   If callers must assemble the same subtotal/discount/rounding sequence, ownership is scattered. Keep coordination inside the policy; split internal collaborators when their rules justify it. More interfaces do not automatically create a better abstraction.

   Imagine two callers both applying discount before rounding. If the rule changes to require another eligibility check, each caller must learn the new sequence. One calculateTotal operation gives that decision a single home. Separate internal calculators can still be useful, but callers should not have to reconstruct the pricing policy from them.

   </details>

1. Who owns the save-success/notification-failure decision?

   <details>
   <summary>Show answer</summary>

   A repository can report whether its write completed, and a notification adapter can report a delivery attempt. Neither knows whether the business accepts an order without an immediate email. The use case chooses that policy and its transaction boundary; for durable later delivery, it can [save an outbox entry with the order](reliable-asynchronous-operations.md#topic-72). Retrying order placement also needs an explicit duplicate-request policy.

   </details>

1. A freight calculator defines a distance lookup but returns a map vendor’s `RouteResponse`. Can the calculator build without the vendor? Who should decide whether a route qualifies for free shipping?

   <details>
   <summary>Show answer</summary>

   The return type still requires the vendor library. Return the distance in an agreed unit and distinguish an unavailable lookup from a known unreachable destination. The adapter translates the vendor response. Freight policy applies the free-shipping threshold. If calculation still calls the map provider on every request, provider latency remains a runtime dependency.

   </details>

For a recent work change, mark which edits were required by the business feature and which existed only because implementation details leaked. In the restaurant analogy, identify the responsibility owner, related internal work, cross-boundary dependency, and visible contract separately.

## References

- [E. W. Dijkstra: On the role of scientific thought](https://www.cs.utexas.edu/~EWD/transcriptions/EWD04xx/EWD447.html)
- [Martin Fowler: Reducing Coupling](https://martinfowler.com/ieeeSoftware/coupling.pdf)

*Java snippets are illustrative and were not compiled or executed.*
