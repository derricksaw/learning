# 023 · Incident packet for parcel P

[Exercise 023](../../requirements/023-shipping-recovery.md) · [Current HTTP contract](../api.md) · [Carrier interface](../../src/main/java/dev/learning/orders/shipping/CarrierGateway.java)

This fictional extension splits one order into parcels P and Q. Either parcel may need a replacement after a confirmed void. A packing desk needs a status within 2 s. It can wait five minutes for a printable label before a supervisor takes over.

## The missing reply

The new provider accepts a purchase key and parcel details. For 24 h, repeating the key with the same details returns the original purchase. Reusing a key with a different payload during that window is rejected. After 24 h a repeated key can create another purchase. A lookup by key may lag up to 90 s. The provider cannot join a database transaction. A confirmed void guarantees the label cannot ship. After handover, a void can fail permanently.

| Time | Observation |
|---|---|
| 09:00:00 | Local database acknowledges a request for P. |
| 09:00:01 | Worker A starts a purchase. |
| 09:00:02 | A times out before recording a result. |
| 09:00:03 | The broker redelivers the job to B. A supervisor also opens P. |
| 09:00:10 | Lookup returns “not found”. |

**TODO 023** · Record what the desk should see at two seconds and what it may safely do at ten. Sketch the [reachable states](../../../../software-design/testing-guarantees.html#topic-180) of the local request and provider purchase. Include two histories consistent with all five observations. Define the identities for an order, a parcel purchase, a replacement and a delivery attempt. State which properties must survive a process restart.

## Split the arrows

The proposed broker redelivers until acknowledged. A relay may crash after publication and before recording it. Worker A can resume after B begins. The UI requests cancellation while both are active.

**TODO 023** · On one line per step, give the actor, durable change, message and possible crash. Mark where an inbox could suppress repeated work and which operations remain outside its transaction. Explain whether [atomic commitment](../../../../database/consistency-and-recovery.html#topic-61) is available. Move a crash from just before to just after the paid effect and then across the acknowledgement. Challenge the design with the shortest duplicate-purchase trace you can produce if workers generate new purchase keys on retry.

**TODO 023** · Budget an inquiry that has 2,000 ms remaining, needs 200 ms for local work, and can take up to 600 ms per lookup. Allow a 300 ms delay between attempts. Compare that budget with a three-attempt client calling a three-attempt adapter. Explain what [jitter](../../../../production/network-requests-and-retries.html#topic-69) changes during a restart.

## A second purchase key

At 09:01:20 the carrier sends two callbacks for **the same label reference**. The supervisor says a manual replacement for P already shipped. The carrier ledger ties both callbacks to a **different purchase key** supplied by the supervisor’s terminal. The ledger has yet to settle the original key. A lookup of the original key then fails because the provider goes offline.

**TODO 023** · Find the first observation your model cannot explain. Amend it or identify a rule violation. Write a reconciliation table for P and Q with columns for confirmed evidence, missing evidence, permitted action, owner and escalation time. What if no conclusive result arrives for 25 h? Compare with a second provider that supports lookup by reference only and has no purchase keys. State the [adapter capability](../../../../software-design/platform-system-design.html#topic-137) the workflow must know and the guarantees it can still offer. Include one check that makes a repeated repair safe.
