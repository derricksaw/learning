# 018 · What does “cancelled” promise?

[Exercise and source links](../../requirements/018-cancellation-contract.md) · Proposed change to Order Lab

## Translate the request

Sales says “cancelled” when an agent clicks. Warehouse says it after the order can no longer be packed. The customer wants to know whether the order can still leave the warehouse. Define one observable promise and one thing outside its scope.

- **Operations** accepts a whole-order cancellation only before five minutes have elapsed from order creation, with zero units packed and no invoice. The deciding time is the authoritative server time when the protected decision is made. Exactly five minutes is too late.
- **Warehouse** needs every cancelled order excluded from future packing and invoicing. The full quantity returns to stock exactly once. For this proposal, all physical dispatch follows a recorded packing step.
- **Support** needs the original result when it repeats the same cancellation request after losing the response, even after the cutoff. A new request for an already cancelled order must also have a defined outcome.
- **Planning** expects about 20 requests per second at peak and asks for a “fast answer”. Name what you would measure, a proposed target, the workload, the observation window and treatment of timeouts. Identify one assumption that could invalidate the plan.

<!-- TODO 018: Write the promise, the excluded case, a measurable target and an assumption to verify. -->

## Fill the contract

Order K was created at 12:00:00 UTC for three units. Treat rows as independent except the explicit replay. All times below are decision times on the same day. Decide which response and durable effects a caller can rely on.

<!-- TODO 018: Complete each outcome and add a row for a different request on an already cancelled order. -->

| Request | Time | Packed | Invoiced | Response and next action | Stock change |
|---|---|---|---|---|---|
| C1 | 12:04:59 | 0 | No | ? | ? |
| C2 | 12:05:00 | 0 | No | ? | ? |
| C3 | 12:04:00 | 1 | No | ? | ? |
| C4 | 12:04:00 | 0 | Yes | ? | ? |
| C5 | 12:04:00 | 1 | Yes | ? | ? |
| C1 again, original reply lost | 12:06:00 | 0 | No | ? | ? |

Specify one request, how the service distinguishes an attempt from an order, and observable replies for success, refusal, unknown order and conflicting reuse of an identifier. If several refusal reasons apply, define which the client sees.

<!-- TODO 018: Add an example exchange and a recovery instruction for a client that gets no response. -->

## Challenge the drawing

```mermaid
stateDiagram-v2
    [*] --> Placed: order accepted
    %% TODO 018: Add proposed order transitions, guards and a forbidden transition as a note.
```

Draw a separate activity flow with lanes for Support, the API and Warehouse. Show the wait for an answer, a timer, a repeat and the handoff after refusal. Circle the action that decides whether a competing pack or invoice can still proceed. Record which schema constraint must change and how each writer participates.

<!-- TODO 018: Draw the lane handoffs and trace opposite winners for cancellation versus first pack and first invoice. -->

**Late change.** A warehouse is piloting offline scanners. Units can leave before packing updates arrive. Strike through one invalid assumption, identify the promise now at risk and give Support a safe action during the pilot.

<!-- TODO 018: Add a revision and the evidence needed to restore the original promise. -->
