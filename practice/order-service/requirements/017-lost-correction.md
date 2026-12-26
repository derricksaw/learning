# 017 — Which stock correction landed?

**Status** ready

Two counters enter the same quantity for the same product. Both lose the response. Later, stock is exactly right. A supervisor wants to credit the successful correction to one counter and asks whether resubmitting will help.

Start at `TODO 017` in the [whiteboard sheet](../docs/workshop/017-lost-correction.md). The trace is synthetic. You can reason from the supplied facts without making any writes or finishing [004](004-distributed-stock-corrections.md).

## Use the real correction path

- [StockCorrectionController](../src/main/java/dev/learning/orders/controller/StockCorrectionController.java) receives an absolute count and an expected version.
- [StockCorrectionService](../src/main/java/dev/learning/orders/service/StockCorrectionService.java) executes the check and replacement in a transaction. A successful method return to the controller follows transaction completion.
- [InventoryRepository](../src/main/java/dev/learning/orders/repository/InventoryRepository.java) contains the guarded update. Match its predicate and affected-row count to the [HTTP outcomes](../docs/api.md).

The **Concurrency lab** can display two captures. **Save** changes development inventory. This exercise uses the paper trace for response loss and requires no live replay.

## Review the argument

A reviewer should be able to change which response was lost or which client was first and rerun the explanation. Mark what changed in the database, what each person learned and what the clocks establish. Show where a proposed receipt would need to survive a crash. Label proposed components explicitly.

Practise [sequence diagrams](../../../software-design/behaviour-diagrams.html#topic-16), [uncertain timestamps](../../../software-design/whiteboard-evidence.html#topic-211) and [explaining the evidence](../../../software-design/technical-writing.html#topic-140).
