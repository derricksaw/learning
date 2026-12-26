# 035 · Warehouse desk log

[Exercise brief](../../requirements/035-pickup-slot.md) · Fictional extension to Order Lab

The desk offers two distinct 15-minute pickup windows on 1 November 2026. New York observes 01:30 twice that morning.

| Window | Local start, including offset | Capacity |
|---|---|---|
| East | 01:30 −04:00 | 1 |
| Late | 01:30 −05:00 | 1 |

Orders A and B are packed. Both buyers selected **East**. A reservation is a five-minute hold. Only a committed confirmation before its exclusive deadline can consume the slot. A carrier acknowledging a message cannot itself confirm a booking.

**TODO 035** · Put both windows on a UTC axis. Choose keys for the two windows, the orders and each hold. Show what one unambiguous receipt would contain. Which of those fields could a packing record prove?

## Reconstruct what the desk may promise

All times in this log use the same UTC clock. The shared store serialises decisions for each window. The desk cannot see an operation between acceptance and commit.

| UTC | Observation |
|---|---|
| 05:00:00 | A's hold H1 commits on API A. |
| 05:04:59 | A's request to confirm H1 reaches the API. The database connection is still waiting. |
| 05:05:00 | API B commits a new hold H2 for B after checking East. |
| 05:05:01 | A's confirmation reaches the store. A retries with the same H1. |
| 05:05:02 | B's confirmation commits. Its HTTP response is lost. |

**TODO 035** · Draw the two APIs and the shared authority. Mark what a waiting caller knows at each line. Record your decision for H1, its retry and a retry of H2. State which checks and change must succeed together. Add one run with no expiry timer and a confirmation at exactly 05:05:00.

## Replace one receipt

Now A's confirmation **committed** at 05:04:59, but the response was lost. Treat all later rows as claims to verify and keep the original policy.

**TODO 035** · Identify the first impossible claim. Write the evidence you would request before moving someone to Late. Give the desk a two-sentence reply that names the valid window, the next check and who owns it. State how long a hold might block the desk if the store is unavailable.
