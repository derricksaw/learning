# 028 — The last document before close

The [document service](../../src/main/java/dev/learning/orders/invoicing/InvoiceDocumentService.java) can return stored content or generate it. Finance measures an incident when an invoice still lacks a stored document five minutes after the first request. Count each invoice once, regardless of retries. All numbers below are synthetic.

## The meeting

> “About one in 10,000. Support can restart it. Why spend two days on a fix before Friday?”

**TODO 028** · Answer in two sentences. State the harm, the boundary of your recommendation and the fact you would check first. Sketch a failure before publication and another during lease release after publication. For each, predict the caller's evidence, the possible stored state, a safe check and the consequence of acting on the reply alone.

## Pilot and exposure

Finance requires a missing-document probability of at most 0.01%. A pilot of 12,000 distinct invoices found zero misses. Assume independent invoices with the same probability for the first pass. At miss probability *p*, the chance of zero misses in *n* trials is (1 − *p*) raised to the power *n*.

**TODO 028** · Find the one-sided 95% upper bound by setting that chance to 0.05. How large would a clean pilot need to be? At the target rate, estimate the chance a branch issuing 3,000 invoices sees at least one miss. Reconsider the pilot if all invoices ran on one healthy morning and the failure requires a Redis interruption.

## Can support cover it?

Planning range per month is 50,000–120,000 distinct invoices, with 1–3 misses per 10,000. Opening a support ticket costs four minutes. Each affected invoice takes another 3–6 minutes to repair and verify. Support has 120 minutes per month. Compare one ticket per invoice with groups of four misses sharing one ticket. Round partial groups up for a concrete workload.

A separate cutoff drill starts at 16:40. The monitor detects outstanding misses after five minutes. A single responder waits three more minutes before opening one ticket. Work then proceeds serially. Finance requires verified recovery by 17:00.

**TODO 028** · Estimate monthly affected invoices and support effort at both extremes. Name the assumption most likely to reverse your staffing decision. Draw the cutoff timeline for one miss and for four simultaneous misses. What is the latest time the first request could arrive and still leave enough time in the slower case?

## Should a warning trigger action?

A separate replay covers 100,000 distinct invoices. The five-minute check is the reference outcome. A warning arrives earlier. Decide what to do with **warned** invoices only.

| Reference outcome | Warning | No warning |
|---|---:|---:|
| Would miss | 9 | 1 |
| Would meet | 91 | 99,899 |

A second dashboard copies the warning stream. An independent inspection of database state on the 100 warned invoices flagged eight of the nine misses and four of the 91 on-time cases. Those counts are conditional on the first warning.

For this decision model only, observing costs MYR 400 per miss and zero otherwise. Intervening prevents a miss and costs MYR 60 every time. A perfect manual check costs MYR 14 per invoice and still requires the MYR 60 intervention on true misses. Assume all actions finish in time.

**TODO 028** · Compare the fraction of misses detected with the fraction of warnings that represent a miss. Update the latter after a repeated dashboard warning and separately after a positive database inspection. Derive the probability thresholds at which your least-cost action changes. Apply them to each group. Revisit your first answer if the manual check takes twenty minutes near close.
