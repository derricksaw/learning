# 035 — Who owns the last pickup slot?

**Status** ready

The warehouse has two packed orders and one staffed pickup window. A carrier confirms the first reservation after the desk has offered the window to another buyer. Design the smallest commitment Order Lab could safely make to either person.

Open the [dispatch log](../docs/workshop/035-pickup-slot.md) at TODO 035. Read [the packing service](../src/main/java/dev/learning/orders/packing/PackingService.java) to identify what is already durable. Booking is a proposal. The worksheet supplies all events and requires no running app or completed packing work.

## Deliver a decision

- Draw the [booking state](../../../software-design/transactional-system-design.html#topic-129) separately from packing. Give the desk one answer per buyer, including what is still unknown to the desk at that moment.
- Use a [state transition](../../../software-design/testing-guarantees.html#topic-181) table to show where a stale confirmation loses authority. Include a retry, expiration exactly at the cutoff and a restarted process that has lost its local timer.
- Explain how a warehouse could keep one slot usable after an abandoned hold. State the time and availability assumptions needed. Include a handoff for a buyer who already travelled.

A reviewer should be able to replay both clock histories, identify the enforcing write and reject a proposed double booking using the evidence in your model. Keep the existing booking-free Order Lab implementation intact.
