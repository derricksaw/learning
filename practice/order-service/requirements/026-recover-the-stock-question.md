# 026 — Recover the stock question after an interruption

**Status** ready

The buyer points to a changing low-stock count. A picker interrupts to ask about an order already on the shelf. Then sales wants a new promise. You have one minute to sort out which facts answer which question.

Open the [interruption cards](../docs/workshop/026-recover-the-stock-question.md). Start at **TODO 026** under “The call”. Cover the later cards. Say your first sentence before drawing a timeline. Try again with a colleague reading the interruptions, or record and replay your own answer.

## What you can check

Read the `summary` and `inventory` queries in [WorkspaceController](../src/main/java/dev/learning/orders/workspace/WorkspaceController.java). Compare [order placement](../src/main/java/dev/learning/orders/service/OrderService.java) with [reserveStock](../src/main/java/dev/learning/orders/repository/InventoryRepository.java). A version is a revision number for one product. No running services, stock edits or prior exercise completion are needed.

## Review the call

- A listener can name each decision, hear how two answers to your first question change the next action and tell what can wait.
- Both explanations fit the evidence available **at that point**. A later observation rules something out for a stated reason.
- Your restart uses the scratch note, keeps the products and orders separate and distinguishes a current read from a guarantee. Verify the proposed next step against the reservation code.

For a second attempt, use [problem framing](../../../software-design/engineering-reasoning.html#topic-107), [thinking aloud](../../../software-design/design-review-practice.html#topic-145), [pinning facts to time](../../../software-design/finding-the-question.html#topic-152), [conversation drills](../../../software-design/real-time-reasoning-drills.html#topic-159) or [recovering the thread](../../../software-design/changing-questions.html#topic-165).
