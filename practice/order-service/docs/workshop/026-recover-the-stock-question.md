# 026 — Three calls about the same shelf

Use these fictional call notes with the real [inventory and summary queries](../../src/main/java/dev/learning/orders/workspace/WorkspaceController.java). Short labels stand for distinct order IDs. Cover the later cards. Record each reply before moving on.

## The call

> “At 09:00 the dashboard showed two low-stock items. Now it says one. Did the delivery fix product 42? I have to confirm or cancel the rush replenishment by 09:10.”

The buyer cancels the rush only if at least nine units of product 42 are available at the **09:08 check**. At 09:00, products 42 and 24 had four and three units available respectively. Both have a reorder point of five. No other products changed.

**TODO 026** · Give the buyer a two-sentence reply. Separate the proposed explanation from the decision due now. Ask one question and say how two answers change the next action. Give two different changes to inventory that could produce the dashboard reading and identify a check that distinguishes them.

## First read-back

At 09:04 Inventory reports product 42 at eight available, version 8. Product 24 still has three. A warehouse message says “Nine delivered” and names product 24. A colleague says, “So the warning cleared for 42. We can cancel.”

**TODO 026** · Attach a subject and time to each fact. Read the colleague's reasoning aloud. Supply the missing premise, then test it against the actual threshold and the buyer's rule. Which observation narrows your earlier explanations? Which claim is still unverified?

## Interruption

**TODO 026** · Leave yourself a scratch note of at most twelve words. Cover everything above it.

> “The picker is waiting. Order K for three units of 42 was placed at 08:55. Should we subtract three from the eight again? Also sales wants to promise six **new** units for order L. Can I say yes now?”

**TODO 026** · Resume using only your note. Separate the stock question about K from the commitment about L. Point to the exact write that matters for each. Say which facts would let you make a promise and when you will get back to the buyer.

## New evidence at 09:08

Order K is confirmed `PLACED`. L is still only an enquiry. A different order for four units of 42 committed at 09:07. The 09:08 inventory read shows four available. The picker still has no confirmation that K was packed.

**TODO 026** · Update only what changed. Give one instruction to each caller. What would change if the new order had instead been for a different product with enough stock and the 09:08 reading for 42 had stayed at eight? Name a fact the inventory screen alone cannot establish.
