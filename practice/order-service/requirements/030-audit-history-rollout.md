# 030 — Did the history rollout help operators?

**Status** ready

A dashboard says order history is faster. Operators report more abandoned searches. Decide whether to extend the rollout and specify the measurement you would trust next.

Open the [rollout audit](../docs/workshop/030-audit-history-rollout.md) at **TODO 030**. It supplies a client trace summary, a comparison group and a later operating change. Start with the release lead's claim. Save your first answer before reading the last section.

## Scope and supplied evidence

Inspect [offsetPageV1](../src/main/java/dev/learning/orders/workspace/OrderHistoryRepository.java) and the [history query contract](../docs/api.md#production-query-exercises-007011). Both APIs share PostgreSQL. The case imagines an experimental build with a working alternate query. All measurements are synthetic. No local V2 implementation, database seed or query changes are needed.

## What a reviewer should be able to reproduce

- Your estimate has a named population, baseline, time window and unit. The reader can reproduce both the dashboard figure and the deadline outcome including missing replies.
- A diagram distinguishes factors known before routing, changes made by the release and records dropped by measurement. You explain which effects the proposed comparison would hide.
- Your rollout recommendation includes what the data cannot establish and a feasible experiment that guards ordinary traffic against interference.

See [critical thinking](../../../software-design/engineering-reasoning.html#topic-110), [missing comparisons](../../../software-design/changing-questions.html#topic-163) and [selection effects](../../../software-design/causal-reasoning.html#topic-194).
