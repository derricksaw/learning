# 017 · One new version, two claims

[Exercise and source links](../../requirements/017-lost-correction.md) · Illustrative trace

## Draw only what you know

A and B are separate API instances sharing PostgreSQL. R and S are paper labels for operator actions. They are absent from the actual request body. Both operators first read product 41 at 12 units, version 7. No other writer acts. The database stays healthy. Both handlers finish and their replies are lost before reaching the screens.

| Observation | Time on that observer’s clock |
|---|---|
| A receives R, `PUT /inventory/41/stock` with `available=9` and `expectedVersion=7` | 10:00:00.100 |
| B receives S with the same path and body | 10:00:00.135 |
| Both screens report connection errors | Later, after the client timeouts |
| A fresh read reports 9 units, version 8 | After both handlers finish |

The API clocks are each within 25 ms of a common reference. Write the two arrival intervals. At what common error bound can you first lose a strict arrival order? What would exact arrival times prove about the database write order?

<!-- TODO 017: Add time ranges and name the event that actually decides the contested update. -->

```mermaid
sequenceDiagram
    participant R as Counter R
    participant A as API A
    participant DB as PostgreSQL
    participant B as API B
    participant S as Counter S
    R->>A: Set 9 from version 7
    S->>B: Set 9 from version 7
    Note over A,B: Arrival order is under investigation
    %% TODO 017: Show two possible database orders, the reply paths and the later read.
```

Treat the first two arrows as the requests under investigation. Redraw their timing if necessary. Add a row state beside each database step, including the condition for a rejected update. Cross-check that the API named on every arrow can reach that row. Write the specific observation that would prove each of “sent”, “committed” and “seen by the operator”.

## Change the evidence

<!-- TODO 017: Fill both rows before reading the new evidence. -->

| Hypothesis | R’s HTTP result at A | S’s HTTP result at B | Later stock and version | Fits initial evidence? |
|---|---|---|---|---|
| R changed the row | ? | ? | ? | ? |
| S changed the row | ? | ? | ? | ? |

<details>
<summary>Open after drawing both histories</summary>

A proxy log now ties **R** to a complete upstream **409 STALE_INVENTORY** from A. The browser connection closed before the proxy could send it. This is new evidence for the exercise. Revisit only the claims it changes.

</details>

<!-- TODO 017: Write a two-sentence reply to the supervisor, before and after the new observation. -->

## Sketch the next incident

Keep the same participant positions. Add one proposal that makes a correction attributable even if the response disappears. Identify the evidence writer, the reader and the crash window between the stock change and the new evidence. Try to break your proposal with a second attempt.

<!-- TODO 017: Draw the proposed change and the failed acknowledgement. Show how a repeated action is recognised. -->

Now assume a separate client retries every timeout twice. For 40 original requests per second where every attempt times out, estimate steady-state attempts per second after retries fill the pipeline. Sketch how added work could create more timeouts, and explain how fetching a fresh version on every retry changes the risk. The current console makes no such automatic retries.

<!-- TODO 017: Add the attempt rate, feedback loop and a stop condition. -->
