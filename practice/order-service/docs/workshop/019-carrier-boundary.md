# 019 · Two carriers, one shipping rule

[Exercise and source links](../../requirements/019-carrier-boundary.md) · Design review

## Draw the current system

Start with a successful simulated label. Add the order lookup, capacity check and actual implementation invoked. Mark the application boundary. On a second copy, draw only source dependencies. Use a legend explaining which way each arrow points.

```mermaid
flowchart LR
    C["ShippingLabelController"] -->|"create"| S["ShippingLabelService"]
    %% TODO 019: Complete the runtime call path and draw a separate dependency view.
```

Annotate the responsibility of each box. Which part knows about HTTP? Which owns the capacity limit? Where could the simulated response be replaced? Identify one extra layer that would only forward a call.

## Try the proposed contracts

Assume **one order, one shipment**. An order holds a product ID and a count in pieces. In this scenario all eligible products ship in cartons of **up to six pieces**, with a partial final carton allowed. Warehouse policy initially permits 1–18 pieces. The carrier is selected by warehouse configuration. Both proposed providers can charge money. No real purchases are part of this exercise.

| Provider | Request | Reply |
|---|---|---|
| North | `ref` as text and `pieces` as an integer | `accepted` with tracking code, or `rejected` |
| Lake | `customerReference` as text and `cartons` as an integer | shipment number on purchase, or a validation error |

Both can lose the reply after accepting a shipment. Neither promises to deduplicate requests. Assume tracing by reference is available to a human through each provider’s support desk.

<!-- TODO 019: Fill the provider requests, stop conditions and information visible to the caller. -->

| Attempt | North request or reason to stop | Lake request or reason to stop | What the operator can conclude |
|---|---|---|---|
| K, 6 pieces | ? | ? | ? |
| L, 7 pieces | ? | ? | ? |
| M, 19 pieces | ? | ? | ? |
| L, reply lost after sending | ? | ? | ? |

Propose the smallest input and result the application needs. State who owns the eligibility rule, packing calculation, provider encoding and recovery decision. Mark what the existing return type can express and one outcome that needs special treatment. Explain whether a timeout permits trying the other carrier.

<!-- TODO 019: Write the proposed interface, owner of each decision and an operator instruction for uncertainty. -->

## Test where changes travel

A teammate wants each carrier implementation to reach back into `ShippingLabelService` for eligibility and read the order table directly. Draw the runtime callback loop and the hidden data dependency. Check whether the same loop exists in the source dependencies. Replace the shortcut with a simpler contract. Explain which decisions can remain private to the order module.

<!-- TODO 019: Compare the shortcut with your proposed module boundaries. -->

Change one fact at a time. First Lake introduces a new API version that accepts pieces while some warehouses still use cartons. Then Warehouse lowers its global limit to 12 pieces. List the files or components affected by each change. Compare a direct branch and separate adapters. Give a cost of each and a condition that would make you switch.

<!-- TODO 019: Record the change impact, repeated decisions and the reason to retain or replace the gateway abstraction. -->
