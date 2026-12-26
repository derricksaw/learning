# 027 — Can the invoice checks finish before dispatch?

**Status** ready

A finance lead wants a human sign-off step after document generation. Work out whether one person has to cover a whole batch, whether the proposed policy can be applied and who can actually do the work.

Start at **TODO 027** in the [dispatch worksheet](../docs/workshop/027-assign-independent-reviewers.md). It supplies a frozen snapshot, a staffing roster, policy amendments and one absence. Draw arrows or fill a small table. Keep different policy readings on separate copies.

## Scope

[The facts query](../src/main/java/dev/learning/orders/workspace/BillingReviewController.java) joins an order to its invoice and that invoice to a document. [Exercise 015](015-billing-review.md) handles missing records. This exercise starts with complete records. The sign-off rules and staffing data are fictional additions for design review. Leave the application unchanged. No setup or earlier implementation is needed.

## Acceptance

- Every approval names the exact invoice, reviewer and slot. Show a case that distinguishes the two readings of “one reviewer”.
- A decision about a hold identifies every applicable rule, the unresolved conflict and who has authority to settle it. Test the exception on both sides of its boundary.
- A failed assignment includes a small conflict that can be checked by dropping each of its requirements in turn. For the repair, show the actual schedule, cost and residual risk.

Revisit [reading relationships backwards](../../../software-design/relationship-reasoning.html#topic-155), [scope of a condition](../../../software-design/combining-rules.html#topic-166) and [restoring feasibility](../../../software-design/combining-rules.html#topic-171).

For the [approval workflow](../../../software-design/transactional-system-design.html#topic-134), include the final delegation case. Check whether two simultaneous submissions could leave contradictory decisions and whether the policy decision can be reconstructed after the roster changes.
