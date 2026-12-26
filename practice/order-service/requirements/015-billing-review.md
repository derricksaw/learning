# 015 — Can finance file this batch?

**Status** ready

Start with [finding the real question](../../../software-design/finding-the-question.html#topic-151) and [following the same object](../../../software-design/relationship-reasoning.html#topic-154). For a warm-up, try [one change of facts](../../../software-design/real-time-reasoning-drills.html#topic-160).

> “There are documents in the register. The supplier is chasing us again, and we invoiced this product yesterday. Can I file the latest batch? If I can’t, what should I do first?”

Before opening the code, write the question in one sentence. Name the group you are checking and the one thing finance needs from you. Then draw one line per order. Circle the identifier on each side of a link that proves the two records belong together.

## Read the evidence

In [Order Lab](../README.md), open **Invoices → Can finance file this batch?**. Select **Sketch pad · Finance practice** if the optional data is installed. Each row traces an order to its own invoice and that invoice’s document. The screen shortens UUIDs for readability. The endpoint returns full IDs.

1. Give yourself one untimed attempt. Cross out facts that would still be true if the answer were different.
2. A colleague says, “There’s a document on the next row. Does that help?” Explain your answer with one arrow.
3. Predict the next action and its order ID. Change only one row in your sketch. Which part of your answer needs to change?
4. Try the same case again with a short time limit. Aim to state the question first. If the relationships get confusing, pause and redraw the affected line.

## Finance policy

A batch contains **up to five newest orders for one product**. Choose the newest by creation time and then by higher UUID on a tie. The supplied list is already in review order, oldest first, with lower UUID first for equal times. The business rule uses that order for priority.

- A row is complete when the order has its own invoice and that invoice has its own document.
- A batch with no orders has a separate outcome. Finance files only a nonempty batch where every row is complete.
- When work remains, finance wants a single instruction for the **first incomplete order**, regardless of the kind of missing record. Include the order ID in that instruction. A document can only be rendered for an existing invoice.

| Action | Meaning | Decision’s order ID |
|---|---|---|
| `NO_ORDERS` | The product exists and has no orders | `null` |
| `CREATE_INVOICE` | An order needs its invoice | That order’s UUID |
| `RENDER_DOCUMENT` | An invoiced order needs its document | That order’s UUID |
| `READY` | Finance can file the whole batch | `null` |

## Your one implementation task

Open [BillingReviewPolicy.java](../src/main/java/dev/learning/orders/workspace/BillingReviewPolicy.java) at `TODO(015)`. Implement `decide(List<Fact> facts)`. A Java record is a small value object. Read a field with its accessor, for example `fact.orderId()`. A missing invoice or document has a null ID. The list is immutable. Return a `Decision` using one of the supplied `Action` values. Leave the database and screen unchanged.

[BillingReviewController](../src/main/java/dev/learning/orders/workspace/BillingReviewController.java) supplies the evidence. Spring’s `@GetMapping` routes a GET request and `@PathVariable` reads the product ID from its URL. The SQL selects a bounded batch before joining records. Left joins preserve incomplete orders. One statement gives a consistent view of the rows for that request. Two separate requests can see different data.

The facts endpoint works immediately. **Check decision** returns HTTP 501 with `BILLING_REVIEW_UNFINISHED` while the method is unfinished. A successful check will display the returned decision alongside the exact facts used to make it. Neither endpoint generates documents, files records or writes to the database. This exercise needs no changes to the unfinished SQL, caching or packing exercises.

## Optional sample data

If products 15015 and 15016 are already present, **skip setup**. On a new development database, start the [application](../README.md) first so migrations have run. The [fixture](../scripts/seed-billing-review.sql) adds two products, six orders, four invoices and three documents. It affects the dashboard totals and leaves existing inventory balances alone. A duplicate key aborts the insert transaction. Run only once on a local development database.

For Docker Compose, from `practice/order-service`, use

```bash
docker compose exec -T postgres psql -v ON_ERROR_STOP=1 -U orders -d orders < scripts/seed-billing-review.sql
```

For the rootless runner on Debian, use

```bash
LD_LIBRARY_PATH="$PWD/.local/tools/usr/lib/$(uname -m)-linux-gnu" \
PGPASSWORD="$(cat .local/state/database-password)" \
  .local/tools/usr/lib/postgresql/17/bin/psql -X -v ON_ERROR_STOP=1 \
  -h 127.0.0.1 -p 5433 -U orders -d orders -f scripts/seed-billing-review.sql
```

Alternatively, place several orders for a single available product using **New order**. Choose **Create invoice** for some orders, then **Open document** for one of those invoices. These actions change local data and consume stock when orders are placed. Use **Refresh facts** after changes.

## Review cases

| Try this | What to check |
|---|---|
| Choose product 15015 on a fresh fixture | Only orders ending their displayed prefix in 2 through 6 appear. The first two share a timestamp. |
| Choose the empty 15016 product | Distinguish an empty batch from a completed one. An unknown product instead produces HTTP 404. |
| Compare two incomplete orders with different missing records | Review priority determines which order wins. Reversing their times can change the answer. |
| Complete one missing document | Explain whether the group is now ready. Use the new snapshot to justify the next action. |
| Complete every row in the window | An older incomplete order outside the window has no effect. Neither does a missing document on another product. |
| Place one more order | Identify both the new member and the row that fell out before predicting the decision. |

After editing, rebuild and restart the APIs using your [usual runner](../README.md). Try the following read-only checks through the frontend proxy. Either `a` or `b` can serve them.

```bash
curl -i http://127.0.0.1:5173/api/a/workspace/billing-review/15015/facts
curl -i http://127.0.0.1:5173/api/b/workspace/billing-review/15015
```

Ask for a code review of the saved method. Trace an empty batch, two different blockers and a full batch. Explain why your answer stays valid when another order has a document. The existing `./mvnw verify` and `npm --prefix frontend run build` check application support. They do not grade your decision.
