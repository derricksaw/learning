# 027 — One reviewer for every invoice

Use this fictional, frozen [finance snapshot](../../requirements/015-billing-review.md) for one product. Short labels stand for distinct IDs. All documents were generated at 15:45. The following review happens outside the app.

| Order | Invoice | Document | Eligible independent reviewers | Account |
|---|---|---|---|---|
| O41 | I71 | D11 | Nia, Mo | Standard |
| O42 | I72 | D12 | Mo, Sol | Standard |
| O43 | I73 | D13 | Nia | Restricted |

## Read the policy before scheduling anyone

> “We need one reviewer for every invoice before the batch goes out.”

**TODO 027** · Ignore time limits for now. Write both meanings and use the smallest subset of these rows that separates them. Draw one chain from reviewer to order and read it backwards. Which further document, if any, does that person’s approval cover? Explain whether having a document suffices for release.

## A late change to dispatch rules

The controller confirms that different invoices can have different reviewers. A review starts only after its own document exists. Each takes a full ten-minute slot. A person can handle one review per slot. The whole batch goes together after every review. Finishing exactly at the cutoff is allowed.

- Normal pickup and review cutoff are both 16:00. A courier delay moves pickup to 16:10 and extends the review cutoff to 16:10 for standard accounts only. Test each review against its own cutoff.
- A regional director says urgent invoices **must ship** once reviewed. The account policy says **never ship** an invoice on hold. Neither rule specifies precedence. The finance controller owns the combined policy.
- I72 is urgent and on hold. The courier is delayed.

**TODO 027** · Draw the time window for each review starting at 15:50. Test a 16:10 finish on I72 and I73 first with the delay and then without it. Identify which decision still needs escalation even with all reviews complete. Draft the exact question to ask.

## A call at 15:49

For this round the controller has verified that the hold was lifted, and the courier is **on time**. First schedule the team as listed. Then Sol calls in sick.

**TODO 027** · Trace how Sol's absence changes the choices for each invoice. Reduce any impossibility to essential demands and available slots. Show why weakening each part of that conflict makes the reduced problem feasible. Keep eligibility fixed.

## Which intervention is worth buying?

- An independent backup trained for I72 can join at 15:50 for MYR 60.
- A later pickup costs MYR 25. The controller will authorise the delay extension for standard accounts if purchased.
- A manager offers to review I73 for free. The manager prepared I73 and fails the independence rule.

**TODO 027** · Test each offer with Sol absent. Show start and finish times for any schedule you would accept. Distinguish review deadlines from pickup time. Which two reviews could trade places and which approval would have to stay put? Recommend an option and name the dependency that could still break it.

## Preserve the decision

At 15:58 a delegate and the original reviewer submit opposite decisions for the same invoice. The authority to delegate ended at 15:57, but one screen still shows the earlier policy. Neither decision has committed yet.

**TODO 027** · Add the approval record you would retain. Specify who checks the delegation and when. Show how a simultaneous second decision is handled, how a later auditor can reconstruct the policy in force and which record makes dispatch safe to release.
