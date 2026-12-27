# Software engineering and system design

Start with a question you want to answer. Pick a [short route](#short-routes), [browse by subject](#browse-by-subject) or [find a related Order Lab exercise](#order-lab-practice). The [offline reader](learning-path.html) contains the lessons for topics 01–220. The [16 planned topics](#planned-paths) are outlines.

## Browse by subject

Topic numbers are stable references. The title opens the source lesson. Links inside a description offer related reading. For a deeper look, try `/learn path 09` or `/learn-deep path 09`. See the [full note index](README.md#note-index) for more material.

| Area | Topics | Area | Topics |
|---|---|---|---|
| [Technical modelling](#technical-modelling-fundamentals) | 01–08 | [System diagrams](#system-diagrams-and-visual-expression) | 09–25 |
| [Requirements](#requirements-and-technical-specification) | 26–35 | [Architecture](#software-architecture-and-design) | 36–50 |
| [Data](#data-and-consistency) | 51–63 | [Distributed systems](#distributed-systems-and-reliability) | 64–79 |
| [Performance](#performance-and-scalability) | 80–92 | [Production](#production-engineering-and-operational-design) | 93–106 |
| [Engineering judgement](#engineering-judgement-and-decision-making) | 107–127 | [Applied design](#applied-system-design) | 128–139 |
| [Communication](#technical-communication-and-real-time-reasoning) | 140–150 | [Logical thinking](#logical-thinking-in-real-time) | 151–160 |
| [Changing questions](#following-a-question-as-it-changes) | 161–165 | [Interacting rules](#reasoning-about-rules-that-interact) | 166–171 |
| [Dependency diagrams](#drawing-complicated-dependencies) | 172–178 | [Design guarantees](#checking-whether-a-design-can-keep-its-promises) | 179–184 |
| [Quantitative judgement](#quantitative-judgement) | 185–190 | [Causal reasoning](#causal-reasoning) | 191–196 |
| [Risk coverage](#choosing-which-risks-to-cover) | 197–203 | [Corrected facts](#systems-that-handle-late-or-corrected-facts) | 204–208 |
| [Whiteboard practice](#explaining-evidence-at-a-whiteboard) | 209–214 | [Collaboration](#working-through-disagreement) | 215–220 |

## Short routes

Choose a route by the result you want. Keep one example throughout. If you have ten minutes, take the first topic, make a prediction and check it. With more time, follow the remaining topics and try the final change without looking back.

| Route | Topics in order | What to produce | Change the case |
|---|---|---|---|
| Find the question | 151 → 152 → 154 → 159 → 160 | Write one sentence naming the decision, then draw just the relationships that could change it. | Room B has clearance. A colleague corrects you. The tested projector was moved out of B. What changes? <details><summary>Compare a reply</summary><p>“The room still has clearance. I need the ID and test result of its replacement projector before I can clear the rehearsal.” The correction breaks the equipment link. It leaves the room check intact.</p></details> |
| Draw a system | 09 → 13 → 14 → 16 → 24 | Sketch a return at a bike dock. Trace the request from the rider to the record that ends the rental. | The receipt never arrives. Mark what the rider knows and what only the server can confirm. <details><summary>Compare a reply</summary><p>“The dock saw the lock engage. The rider lacks a receipt. I’ll look up the return ID in the rental ledger before advising another attempt.” A lost notification can follow a successful write. Draw the receipt independently of the commit.</p></details> |
| Weigh a risk | 114 → 115 → 121 → 125 | Recommend whether to release with one stalled export per 10,000. Name the recovery owner and a reason to reconsider. | Keep the rate fixed. Support can restart the job, but the customer may receive the wrong file. What changes? <details><summary>Compare a reply</summary><p>“Pause the affected delivery route until we verify who can receive each file. Restarting might repeat a disclosure.” The incident frequency stayed fixed, but an exposed file cannot be recalled by rerunning the job.</p></details> |
| Recover the thread | 161 → 162 → 164 → 165 | Write the last agreed fact, the branch under discussion and the decision that is still open. | The retry really did settle twice. The caller now wants to know whether to stop all sales. What becomes relevant? <details><summary>Compare a reply</summary><p>“We’ve established two settlements. The open decision is how much traffic to pause. Can we isolate the retry path and verify that first purchases are safe?” The original evidence still matters. Deciding scope also requires evidence about who else is exposed.</p></details> |
| Untangle rules | 166 → 167 → 168 → 169 → 170 | Draw a batch, assign reviewers and identify which policy blocks the remaining case. | A case needs one independent reviewer today. The only qualified independent reviewer is absent. Which constraints conflict? <details><summary>Compare a reply</summary><p>“The qualified reviewers available today all helped prepare the case. We need another independent reviewer or a later deadline.” If an independent person is available tomorrow, moving the deadline restores feasibility while preserving independence.</p></details> |
| Draw the evidence | 172 → 178 → 209 → 210 → 214 | Sketch a chain of evidence and label which participant knows the outcome at each step. | The printer has a completion record for J2, but its message never reaches the queue. How do you redraw the evidence? <details><summary>Compare a reply</summary><p>“I’ll put completion beside the printer, stop the return arrow short of the queue and leave collection unconfirmed.” The record changes the printer’s account. It gives the queue no new information until someone retrieves it.</p></details> |
| Test a rollout | 185 → 187 → 194 → 198 → 202 | Weigh a clean pilot against possible missing failures and allocate two days to safeguards. | The dashboard excluded timeouts. Which claims survive and which fix deserves another look? <details><summary>Compare a reply</summary><p>“The chart describes completed jobs. I need the count and duration of timed-out attempts in both groups before calling the rollout faster.” Recalculate exposure using all attempts, then compare which additional failures each candidate fix covers.</p></details> |
| Handle pushback | 215 → 216 → 217 → 218 → 220 | Run a short meeting. Find the real commitment, make an offer and get the recovery owner to repeat it back. | Only Jo covers the noon session and the required hour of follow-up. Jo now has to leave at 13:00. Which part of the agreement changes? <details><summary>Compare a reply</summary><p>“The noon commitment still matters. Jo can no longer complete the required check. I’ll ask for a replacement who can take both hours and keep the session paused until they confirm.” Simply handing over the second hour would violate the same-operator rule.</p></details> |
| Rebuild a model | 04 → 09 → 19 → 160 | Draw a real example, derive a relationship, then test it when one rule changes. | One pass can admit a member twice. An unused pass still expires. What goes on each end of the line between Pass and Entry? <details><summary>Compare a reply</summary><p>Each entry consumes one pass in this example. One pass permits zero, one or two entries. Put 1 by Pass and 0..2 by Entry. Expiry does not create an entry.</p></details> |
| Defend a decision | 151 → 146 → 115 → 147 → 165 | Name the decision, ask for the fact that matters and revise your recommendation under questioning. | You approved a manual restart for late exports. A colleague interrupts to say support is unavailable overnight. How do you resume? <details><summary>Compare a reply</summary><p>“We were deciding whether manual recovery protects the deadline. Overnight coverage was an assumption. I would limit the launch to staffed hours until we can recover an overnight failure within the promised time.”</p></details> |

## Technical modelling fundamentals

| ID | Topic | Description |
|---|---|---|
| 01 | [Systems thinking](software-design/technical-modelling-fundamentals.html#topic-01) | Trace how parts influence one another. Explain how slower responses can trigger retries that slow the system further. |
| 02 | [Abstraction](software-design/technical-modelling-fundamentals.html#topic-02) | Choose what a reader needs to know. Show the same operation first as a promise, then as the [steps behind it](software-design/separation-of-concerns-coupling-and-cohesion.md). |
| 03 | [Decomposition](software-design/technical-modelling-fundamentals.html#topic-03) | Split a large requirement into responsibilities. Test the split by tracing a change that touches several parts. |
| 04 | [Domain modelling](software-design/technical-modelling-fundamentals.html#topic-04) | Draw a booking and a visit from the word “session”. Read a relationship both ways and revise its counts for a no-show or a return visit. |
| 05 | [Responsibility assignment](software-design/technical-modelling-fundamentals.html#topic-05) | Decide who calculates, validates and records an outcome. Identify which component has enough information to enforce the rule. |
| 06 | [System boundaries](software-design/technical-modelling-fundamentals.html#topic-06) | Draw what the team controls and what it depends on. Separate ownership, trust and deployment boundaries. |
| 07 | [Dependency modelling](software-design/technical-modelling-fundamentals.html#topic-07) | Follow calls, shared data and assumptions about timing. Predict which consumers could break when a provider changes. |
| 08 | [Mental models](software-design/technical-modelling-fundamentals.html#topic-08) | Build a small explanation of an unfamiliar system, predict a result and revise the model when observations disagree. |

## System diagrams and visual expression

| ID | Topic | Description |
|---|---|---|
| 09 | [Diagram fundamentals](software-design/drawing-systems.html#topic-09) | Before revealing the bike return diagram, draw one arrow. Name its sender, action and receiver, then add the boundary that matters to the question. |
| 10 | [Visual hierarchy and layout](software-design/drawing-systems.html#topic-10) | Arrange one request so the eye can follow it. Redraw a crowded diagram using alignment, grouping and a second view. |
| 11 | [Choosing the right diagram](software-design/drawing-systems.html#topic-11) | Match the question to structure, order, state, data or physical placement. Recognise what each view leaves unanswered. |
| 12 | [C4 model](software-design/c4-system-views.html#topic-12) | Zoom from system context to containers, components and code. Keep names consistent and stop when the question is answered. |
| 13 | [System context diagrams](software-design/c4-system-views.html#topic-13) | Place a system among its users and external dependencies. Show who initiates each interaction and what they need. |
| 14 | [Container diagrams](software-design/c4-system-views.html#topic-14) | Open the system boundary. Place applications and stores, label protocols, and show which process owns each write. |
| 15 | [Component diagrams](software-design/c4-system-views.html#topic-15) | Zoom into one application. Trace how its internal components collaborate and where a dependency can be replaced. |
| 16 | [Sequence diagrams](software-design/behaviour-diagrams.html#topic-16) | Draw a successful request, then lose its reply. Show calls, returns, alternatives and what each participant knows when a retry arrives. |
| 17 | [Activity diagrams](software-design/behaviour-diagrams.html#topic-17) | Draw decisions, loops, parallel work and joins. Check which paths can finish and which can wait forever. |
| 18 | [State machine diagrams](software-design/behaviour-diagrams.html#topic-18) | Draw the [lifecycle of one entity](software-design/state-machines-and-business-workflows.md). Label transitions with events and guards, then try an invalid transition. |
| 19 | [Entity relationship diagrams](software-design/data-deployment-process-diagrams.html#topic-19) | Derive entities, keys, cardinality and optionality from sample records. Test whether the model preserves history. |
| 20 | [Data flow diagrams](software-design/data-deployment-process-diagrams.html#topic-20) | Follow one field through transformations, stores and external recipients. Mark where sensitive information crosses a trust boundary. |
| 21 | [Deployment diagrams](software-design/data-deployment-process-diagrams.html#topic-21) | Place running instances on hosts, networks and zones. Remove a shared dependency and trace which paths survive. |
| 22 | [Timing and concurrency diagrams](software-design/behaviour-diagrams.html#topic-22) | Align two timelines to reveal overlap, ordering and contention. Mark the exact point where a race changes the outcome. |
| 23 | [Business process modelling](software-design/data-deployment-process-diagrams.html#topic-23) | Use swimlanes and Business Process Model and Notation (BPMN) to show handoffs, human tasks, messages and deadlines. |
| 24 | [Architecture diagram review](software-design/drawing-systems.html#topic-24) | Check a drawing against a concrete request. Find missing actors, ambiguous arrows, mixed levels and assumptions presented as facts. |
| 25 | [Reverse engineering diagrams](software-design/drawing-systems.html#topic-25) | Reconstruct a bike return from routes, traces and stored records. The same rider sees a stale fare in two scenarios. Find where each trace first shows the wrong version. |

## Requirements and technical specification

| ID | Topic | Description |
|---|---|---|
| 26 | [Requirement analysis](software-design/requirements-to-contracts.html#topic-26) | Turn a request such as “add a cache” into a problem statement. Identify the affected user and the observation that would demonstrate improvement. |
| 27 | [Functional requirements](software-design/requirements-to-contracts.html#topic-27) | Describe a behaviour through inputs, preconditions, observable outputs and changes to stored state. |
| 28 | [Non-functional requirements](software-design/requirements-to-contracts.html#topic-28) | Turn “fast” or “reliable” into a measurable target with a workload, observation window and acceptable failure rate. |
| 29 | [Constraints and assumptions](software-design/requirements-to-contracts.html#topic-29) | Separate hard limits from estimates. Identify the uncertain fact most likely to reverse a design decision. |
| 30 | [Use cases and scenarios](software-design/requirements-to-contracts.html#topic-30) | Follow a user's goal through the main path, alternatives, interruptions and recovery. Specify what the user sees at each exit. |
| 31 | [Edge case discovery](software-design/requirements-to-contracts.html#topic-31) | Vary boundaries, identity, timing, order and repetition to discover cases a single successful example misses. |
| 32 | [Business rules and invariants](software-design/requirements-to-contracts.html#topic-32) | Express a condition that must always hold. Find every writer capable of breaking it and locate the enforcement point. |
| 33 | [Decision tables](software-design/requirements-to-contracts.html#topic-33) | Map combinations of conditions to outcomes. Find gaps, contradictory rules and cases that can safely share an outcome. |
| 34 | [API contract design](software-design/requirements-to-contracts.html#topic-34) | Specify requests, responses, errors and retry semantics. Work through what a client can safely assume after a timeout. |
| 35 | [Technical design documents](software-design/requirements-to-contracts.html#topic-35) | Combine scope, diagrams, constraints and decisions into a proposal from which another engineer can implement and test a change. |

## Software architecture and design

| ID | Topic | Description |
|---|---|---|
| 36 | [Cohesion and coupling](software-design/separation-of-concerns-coupling-and-cohesion.md#topic-36) | Examine [what changes together](software-design/separation-of-concerns-coupling-and-cohesion.md) and which dependencies force unrelated components to change together. |
| 37 | [Separation of concerns](software-design/separation-of-concerns-coupling-and-cohesion.md#topic-37) | Separate policy, coordination and infrastructure in one feature. Follow a rule change to see which responsibilities still leak. |
| 38 | [Information hiding](software-design/separation-of-concerns-coupling-and-cohesion.md#topic-38) | Choose what an interface promises and which implementation decisions can change without affecting its callers. |
| 39 | [Dependency management](software-design/separation-of-concerns-coupling-and-cohesion.md#topic-39) | Compare runtime calls with source dependencies. Break a cycle while keeping ownership of the business rule clear. |
| 40 | [Layered architecture](software-design/architecture-boundaries.html#topic-40) | Trace a request across presentation, application, domain and persistence responsibilities. Identify layers that add no useful behaviour. |
| 41 | [Hexagonal and clean architecture](software-design/architecture-boundaries.html#topic-41) | Use ports and adapters to isolate business rules. Test whether an external provider can change without rewriting policy. |
| 42 | [Modular monoliths](software-design/architecture-boundaries.html#topic-42) | Give modules explicit contracts inside a shared deployment. Detect shortcuts through another module's tables or internals. |
| 43 | [Microservices architecture](software-design/architecture-boundaries.html#topic-43) | Weigh independent deployment against network failure, consistency and operating costs. Recognise a distributed monolith. |
| 44 | [Domain-driven design](software-design/domain-driven-design.md#domain-driven-design-in-fulfillment) | Compare what Sales, Fulfillment and Billing each know about one order. Use bounded contexts to separate meanings and aggregates to protect rules. See a [worked fulfilment example](software-design/domain-driven-design.md). |
| 45 | [Service boundary design](software-design/architecture-evolution.html#topic-45) | Compare two ways to split a workflow using data ownership, change frequency, failure isolation and team capacity. |
| 46 | [Event-driven architecture](software-design/architecture-evolution.html#topic-46) | Distinguish facts from commands. Trace a business event through independent consumers and identify hidden ordering assumptions. |
| 47 | [Design patterns and applicability](software-design/architecture-evolution.html#topic-47) | Start with a recurring design problem. Compare a direct implementation with a pattern and identify the change that justifies the extra structure. |
| 48 | [Extensibility and maintainability](software-design/architecture-evolution.html#topic-48) | Test a design against two credible future changes. Identify the smallest interface that keeps both affordable. |
| 49 | [Evolutionary architecture](software-design/architecture-evolution.html#topic-49) | Plan incremental moves between [architectural designs](software-design/repository-architecture-and-design-patterns.html) while old and new components coexist. |
| 50 | [Architecture anti-patterns](software-design/architecture-evolution.html#topic-50) | Recognise shared ownership, excessive indirection and coordinated releases. Find the pressure that created each problem before proposing a fix. |

## Data and consistency

| ID | Topic | Description |
|---|---|---|
| 51 | [Data modelling](database/database-design-and-sql-optimization-native.html#schema) | Translate business facts into a logical model, then choose a physical representation. Test update anomalies and historical queries. |
| 52 | [Data ownership](database/choosing-and-operating-storage.html#topic-52) | Decide which system can settle conflicting values. Define who may write, who holds a copy and how discrepancies are corrected. |
| 53 | [Database selection](database/choosing-and-operating-storage.html#topic-53) | Compare relational, document, key-value and graph stores against the same access patterns, constraints and operational costs. |
| 54 | [Database internals](database/choosing-and-operating-storage.html#topic-54) | Trace a lookup through pages, buffers and a [B-tree index](database/database-design-and-sql-optimization-native.html). Follow a write through persistence and recovery. |
| 55 | [Data access patterns](database/database-design-and-sql-optimization-native.html#indexes) | Design queries and indexes around real filters, joins and ordering. Compare [execution plans](database/database-design-and-sql-optimization.html) as the data distribution changes. |
| 56 | [Transactions and ACID](java/database-transactions-and-spring-transactional.md#2-acid-from-guarantees-to-production-mechanisms) | Trace a commit, rollback and crash. Distinguish the [database guarantees](java/database-transactions-and-spring-transactional.md) from the business rules the application must enforce. |
| 57 | [Isolation and concurrency anomalies](database/consistency-and-recovery.html#topic-57) | Interleave two transactions to reproduce lost updates, dirty reads and write skew. Check which behaviours the chosen database permits. |
| 58 | [Locking and concurrency control](database/consistency-and-recovery.html#topic-58) | Compare conditional updates, version checks and locks under contention. Describe what the losing writer should do. |
| 59 | [Consistency models](database/consistency-and-recovery.html#topic-59) | Express what a reader may observe after a write. Distinguish read-your-writes, eventual consistency and linearizability with timelines. |
| 60 | [Replication and partitioning](database/consistency-and-recovery.html#topic-60) | Draw copies and partitions separately. Predict the impact of lag, a hot key, node loss and rebalancing. |
| 61 | [Distributed transactions](database/consistency-and-recovery.html#topic-61) | Compare atomic commitment with workflows that expose intermediate states. Identify where compensation can restore a business outcome. |
| 62 | [Data lifecycle management](database/choosing-and-operating-storage.html#topic-62) | Follow a record through retention, archival and deletion, including replicas, derived copies and restoration from backups. |
| 63 | [Schema evolution and migration](database/choosing-and-operating-storage.html#topic-63) | Expand a schema, migrate existing rows, verify readers and retire the old shape. Locate the last safe rollback point. |

## Distributed systems and reliability

| ID | Topic | Description |
|---|---|---|
| 64 | [Networking fundamentals](production/network-requests-and-retries.html#topic-64) | Follow DNS resolution, connection establishment and an HTTP exchange. Distinguish connection failures from slow responses. |
| 65 | [Request lifecycle](production/production-request-lifecycle.md#topic-65) | Trace a [request across process boundaries](production/production-request-lifecycle.md). Reconcile browser time, server time, pool waits and overlapping downstream calls. |
| 66 | [Synchronous vs asynchronous communication](production/network-requests-and-retries.html#topic-66) | Decide which result a caller needs immediately, where work can wait and how completion becomes visible. |
| 67 | [Partial failures](software-design/reliable-asynchronous-operations.md#topic-67) | Compare a request that never arrived with one that committed and lost its reply. Determine what the caller can prove. |
| 68 | [Idempotency](software-design/reliable-asynchronous-operations.md#topic-68) | Give a [business operation a stable identity](software-design/reliable-asynchronous-operations.md). Handle simultaneous retries, conflicting inputs and expired records. |
| 69 | [Retry strategies](production/network-requests-and-retries.html#topic-69) | Allocate a timeout and attempt budget across layers. Calculate retry amplification and compare backoff with and without jitter. |
| 70 | [Message queues and brokers](production/message-queues-and-delivery.html#topic-70) | Trace publication, buffering, delivery and acknowledgement. Pause a consumer and estimate how long recovery takes. |
| 71 | [Delivery guarantees](production/message-queues-and-delivery.html#topic-71) | Crash a consumer on either side of an effect and its acknowledgement. Separate delivery guarantees from guarantees about business effects. |
| 72 | [Transactional outbox and inbox](software-design/reliable-asynchronous-operations.md#topic-72) | Couple intent to a database commit. Trace duplicate publication and show where a receiving transaction can suppress a repeat. |
| 73 | [Saga and compensation](software-design/state-machines-and-business-workflows.md#topic-73) | Model a multi-step operation with local commits. Decide what can be undone, what needs correction and who tracks progress. |
| 74 | [Distributed coordination](software-design/distributed-concurrency.md#topic-74) | Explore leases, leader election and [stale owners](software-design/distributed-concurrency.md). Show why a resource may need to reject an old writer after takeover. |
| 75 | [Time and ordering](production/operating-through-failures.html#topic-75) | Compare wall clocks, sequence numbers and causal order. Reconstruct what can be known from conflicting timestamps. |
| 76 | [Circuit breakers and bulkheads](production/operating-through-failures.html#topic-76) | Limit the damage caused by a slow dependency. Compare stopping calls with isolating capacity and test recovery. |
| 77 | [Graceful degradation](production/operating-through-failures.html#topic-77) | Identify what users can still do when a dependency fails. Decide which results can be stale and which operations must stop. |
| 78 | [Failure recovery and reconciliation](software-design/reliable-asynchronous-operations.md#topic-78) | Find incomplete work, compare independent records and design a repeatable repair with an audit trail. |
| 79 | [Disaster recovery](production/operating-through-failures.html#topic-79) | Translate tolerable downtime and data loss into recovery targets. Validate the plan by restoring data and checking application behaviour. |

## Performance and scalability

| ID | Topic | Description |
|---|---|---|
| 80 | [Capacity estimation](production/performance-and-capacity.html#topic-80) | Estimate requests, bytes, storage growth and concurrent work. State units and assumptions, then compare peak demand with the daily average. |
| 81 | [Latency and throughput](production/performance-and-capacity.html#topic-81) | Relate response times, completions and concurrent requests. Explain why a good average can hide a painful tail. |
| 82 | [Queueing theory](production/performance-and-capacity.html#topic-82) | Apply Little's Law over a stable interval with one consistent boundary. Explore how variability and saturation affect waiting time. |
| 83 | [Bottleneck analysis](production/performance-and-capacity.html#topic-83) | Identify the resource limiting throughput. Predict where the limit will move after one specific optimisation. |
| 84 | [Resource management](production/performance-and-capacity.html#topic-84) | Trace competition for CPU, memory, disk, connections and [worker threads](java/concurrency-and-thread-pool-design.md). Find which resource a blocked task still holds. |
| 85 | [Vertical and horizontal scaling](production/performance-and-capacity.html#topic-85) | Compare a larger machine with more instances. Check which work can run in parallel and which shared dependency limits growth. |
| 86 | [Load balancing](production/performance-and-capacity.html#topic-86) | Route traffic using health, load and affinity. Account for slow instances and long-lived connections when traffic is uneven. |
| 87 | [Caching strategies](production/performance-in-practice.html#topic-87) | Connect locality and hit rate to cost. Follow [eviction](leetcode/146-lru-cache.md), a stale fill and an outage to choose freshness and fallback policies. |
| 88 | [Rate limiting and backpressure](production/performance-in-practice.html#topic-88) | Compare rejecting, delaying and slowing incoming work. Decide how to protect shared capacity and signal overload to callers. |
| 89 | [Batch and stream processing](production/performance-in-practice.html#topic-89) | Compare bounded inputs with continuous events. Work through late arrivals, checkpoints, reprocessing and freshness requirements. |
| 90 | [Performance investigation](production/performance-in-practice.html#topic-90) | Form competing explanations for a slow endpoint. Use traces, profiles and query plans to choose the next measurement. |
| 91 | [Load and stress testing](production/performance-in-practice.html#topic-91) | Reproduce realistic traffic, skew and bursts. Define a baseline, a stop condition and the evidence that shows recovery. |
| 92 | [Infrastructure cost modelling](production/performance-in-practice.html#topic-92) | Estimate cost per successful operation, including idle resources, storage, transfer and retries. Find the workload where the cheaper design changes. |

## Production engineering and operational design

| ID | Topic | Description |
|---|---|---|
| 93 | [Observability](production/production-request-lifecycle.md#logs-metrics-and-traces) | Connect [logs, metrics and traces](production/production-request-lifecycle.md) to a user action. Identify what missing spans and sampling prevent you from concluding. |
| 94 | [Monitoring and alerting](production/alerts-and-incidents.html#topic-94) | Turn a user-visible failure into an actionable signal. Set a window and threshold, identify an owner and check for false alarms. |
| 95 | [SLI, SLO and SLA](production/alerts-and-incidents.html#topic-95) | Distinguish the measured indicator, internal objective and external agreement. Calculate an error budget for one user journey. |
| 96 | [Production troubleshooting](production/alerts-and-incidents.html#topic-96) | Build a timeline from incomplete evidence. Separate observations from hypotheses and choose a low-risk way to narrow the cause. |
| 97 | [Root cause analysis](production/alerts-and-incidents.html#topic-97) | Reconstruct a documented incident. Separate the trigger from conditions that amplified it and propose a verifiable prevention measure. |
| 98 | [Deployment strategies](production/release-safety.html#topic-98) | Walk through rolling, blue-green and canary releases. Track traffic, mixed versions and shared state when a release goes wrong. |
| 99 | [Backward compatibility](production/release-safety.html#topic-99) | Test old and new clients against changed fields, defaults, status values and error semantics. Identify a change that parses but alters behaviour. |
| 100 | [Versioning and change control](production/release-safety.html#topic-100) | Coordinate API, schema and configuration changes across independent releases. Define the evidence needed to advance or reverse each stage. |
| 101 | [Feature flags and progressive delivery](production/release-safety.html#topic-101) | Separate deployment from exposure. Choose cohorts, monitor outcomes and plan removal of the flag and obsolete code. |
| 102 | [Rollback and recovery planning](production/release-safety.html#topic-102) | Distinguish reversing a binary from repairing changed data or external effects. Determine when a forward fix is safer. |
| 103 | [Security architecture](production/operational-readiness.html#topic-103) | Draw trust boundaries, identify callers and place authorisation checks at the resources they protect. Limit privileges across services. |
| 104 | [Data protection and privacy](production/operational-readiness.html#topic-104) | Follow sensitive data through collection, logs, exports, retention and deletion. Minimise exposure and document who can access each copy. |
| 105 | [Testing strategy](production/operational-readiness.html#topic-105) | Match a failure risk to the smallest test that can reveal it. Compare unit, integration, contract and end-to-end coverage. |
| 106 | [Operational readiness](production/operational-readiness.html#topic-106) | Review a release with the person who will support it. Verify detection, safe intervention, recovery and ownership under realistic constraints. |

## Engineering judgement and decision-making

| ID | Topic | Description |
|---|---|---|
| 107 | [Problem framing](software-design/engineering-reasoning.html#topic-107) | Separate the symptom, proposed solution and decision due today. Identify which answer would change the next action. |
| 108 | [First-principles reasoning](software-design/engineering-reasoning.html#topic-108) | Derive a design from required guarantees and physical constraints. Remove a familiar component and see what still needs solving. |
| 109 | [Structured logical reasoning](software-design/engineering-reasoning.html#topic-109) | Connect premises to a conclusion. Find an unstated assumption and construct a counterexample that tests it. |
| 110 | [Critical thinking](software-design/engineering-reasoning.html#topic-110) | Check the source, denominator and selection of evidence. Distinguish a plausible story from a supported causal claim. |
| 111 | [Hypothesis-driven investigation](software-design/engineering-reasoning.html#topic-111) | List competing explanations, predict what each implies and select a measurement that distinguishes them. |
| 112 | [Second-order thinking](software-design/engineering-reasoning.html#topic-112) | Follow a change past its immediate benefit. Predict how users, downstream demand and operational work might respond. |
| 113 | [Probabilistic thinking](software-design/engineering-reasoning.html#topic-113) | Estimate how many jobs will fail at a given rate. Group failures into incidents and predict how that changes the incident count and minutes of support work. |
| 114 | [Risk assessment](software-design/operational-risk.html#topic-114) | Combine exposure, severity, detectability and reversibility. Compare a delayed report with a duplicate payout at the same failure rate. |
| 115 | [Edge case prioritisation](software-design/operational-risk.html#topic-115) | Decide whether one stalled export per 10,000 warrants a release delay. Test a traffic spike, slower support and an unverified restart against the same deadline. |
| 116 | [Failure mode and effects analysis](software-design/operational-risk.html#topic-116) | Walk through each step of a workflow. Connect failure modes to local effects, user impact, existing controls and missing safeguards. |
| 117 | [Blast radius analysis](software-design/operational-risk.html#topic-117) | Follow a blocked worker to the shared connection pool. Decide which tenants lose service and where isolation would stop the failure spreading. |
| 118 | [Trade-off analysis](software-design/engineering-decisions.html#topic-118) | Compare two credible options against the same constraints. Identify the assumption under which the other option wins. |
| 119 | [Cost-benefit analysis](software-design/engineering-decisions.html#topic-119) | Weigh build time and ongoing maintenance against avoided incidents, saved effort and customer impact. Make uncertainty visible. |
| 120 | [Opportunity cost](software-design/engineering-decisions.html#topic-120) | Identify the feature, safeguard or investigation a proposed fix would displace. Compare the consequences of delaying each. |
| 121 | [Reversible and irreversible decisions](software-design/engineering-decisions.html#topic-121) | Locate the point of commitment. Choose how much evidence to gather based on the cost and feasibility of changing course. |
| 122 | [Overengineering vs underengineering](software-design/engineering-decisions.html#topic-122) | Compare a manual recovery, a small guard and full automation. Identify the simplest option that still meets the required guarantees. |
| 123 | [Future-proofing](software-design/engineering-decisions.html#topic-123) | Distinguish observed growth from conjecture. Decide which future change needs a seam today and which can wait for evidence. |
| 124 | [Technical debt management](software-design/engineering-decisions.html#topic-124) | Compare the remaining cost of a manual workaround with the time to fix it. Change the retirement date and find when the fix would pay for itself. |
| 125 | [Decision-making under uncertainty](software-design/engineering-decisions.html#topic-125) | Make a provisional choice by a deadline. Name the missing fact, its possible effect and the cheapest way to check it. |
| 126 | [Cognitive biases](software-design/engineering-decisions.html#topic-126) | Find anchoring, confirmation bias, availability bias and sunk-cost reasoning in a design review. Seek evidence against the favoured option. |
| 127 | [Decision records and retrospective analysis](software-design/engineering-decisions.html#topic-127) | Compare a past choice with what was knowable at the time. Separate a sound decision from a lucky outcome. |

## Applied system design

| ID | Topic | Description |
|---|---|---|
| 128 | [File upload and export system](software-design/transactional-system-design.html#topic-128) | Design a [private file workflow](production/file-systems-oss-nas-and-production-file-handling.html). Recover when upload succeeds but the worker crashes before marking the job complete. |
| 129 | [Appointment booking system](software-design/transactional-system-design.html#topic-129) | Protect the last slot when two clients book together. Handle expired holds, late confirmations and time-zone changes. |
| 130 | [Inventory management system](software-design/transactional-system-design.html#topic-130) | Distinguish available, reserved and sold stock. Reconcile a cancelled reservation with a delayed fulfilment event. |
| 131 | [Payment and refund system](software-design/transactional-system-design.html#topic-131) | Track business operations across provider timeouts, duplicate callbacks and partial refunds. Reconcile amounts against an independent record. |
| 132 | [Notification system](software-design/transactional-system-design.html#topic-132) | Coordinate preferences, channels and retry limits. Decide how to handle an ambiguous delivery outcome for different message types. |
| 133 | [Reporting and analytics system](software-design/transactional-system-design.html#topic-133) | Provide a fresh dashboard and a reproducible financial export while source data keeps changing. Define the unit each result counts. |
| 134 | [Workflow approval system](software-design/transactional-system-design.html#topic-134) | Model delegated approval, changing rules and concurrent decisions. Preserve the policy and evidence behind a historical approval. |
| 135 | [Search system](software-design/platform-system-design.html#topic-135) | Connect the authoritative store to a search index. Handle relevance, delayed updates, deleted records and a live rebuild. |
| 136 | [Multi-tenant SaaS platform](software-design/platform-system-design.html#topic-136) | Compare shared and isolated resources. Prevent cross-tenant access and limit the impact of one unusually busy customer. |
| 137 | [Third-party integration platform](software-design/platform-system-design.html#topic-137) | Isolate provider-specific contracts. Keep useful service during rate limits, outages and staggered API upgrades. |
| 138 | [Audit and activity history system](software-design/platform-system-design.html#topic-138) | Reconstruct who changed what and when. Decide how to preserve evidence while respecting access and retention limits. |
| 139 | [Legacy system modernisation](software-design/platform-system-design.html#topic-139) | Map an undocumented dependency, migrate one capability and compare old and new results before retiring the original path. |

## Technical communication and real-time reasoning

| ID | Topic | Description |
|---|---|---|
| 140 | [Structured technical explanation](software-design/technical-writing.html#topic-140) | Build a short explanation around a claim, its mechanism and a concrete example. Remove details that obscure the decision. |
| 141 | [Architecture walkthrough](software-design/technical-writing.html#topic-141) | Begin with scope, follow a request and zoom into the uncertain part. Switch diagrams when the audience asks a different question. |
| 142 | [Technical writing](software-design/technical-writing.html#topic-142) | Write precise guarantees, examples and exceptions. Check whether two independent readers would implement the same behaviour. |
| 143 | [Architecture decision records](software-design/technical-writing.html#topic-143) | Capture context, alternatives, the decision and its consequences. State what change would warrant reopening it. |
| 144 | [Real-time problem decomposition](software-design/design-review-practice.html#topic-144) | Break an unexpected question into the decision, known facts and one missing fact. Find a useful first sentence before solving the entire problem. |
| 145 | [Thinking aloud](software-design/design-review-practice.html#topic-145) | Trace one export across two worker attempts. Say what each new record tells you and revise your hypothesis about the stalled job. |
| 146 | [Clarifying questions](software-design/design-review-practice.html#topic-146) | Ask one question whose possible answers lead to different actions. Explain why that question comes first. |
| 147 | [Defending technical decisions](software-design/design-review-practice.html#topic-147) | Explain the chosen trade-off, make the strongest case for the alternative and identify what would change your mind. |
| 148 | [Challenging technical proposals](software-design/design-review-practice.html#topic-148) | Crash an export worker at three points and compare what survives. Find the exact event that would break a promise to a customer. |
| 149 | [Handling uncertainty](software-design/design-review-practice.html#topic-149) | State what remains unknown, how it affects the recommendation and when the team can expect evidence. |
| 150 | [Design review simulation](software-design/design-review-practice.html#topic-150) | Track a drill across two depots. Draw the relationship that supports each handover decision and challenge it with a lost reply or a change of authority. |

## Logical thinking in real time

| ID | Topic | Description |
|---|---|---|
| 151 | [Hear the question inside the story](software-design/finding-the-question.html#topic-151) | Turn a rushed conversation into one sentence about who needs to decide what, by when. Separate the request from a tempting explanation of the problem. |
| 152 | [Pin each fact to a subject and time](software-design/finding-the-question.html#topic-152) | Reconstruct a room booking before and after a projector swap. Work out which test result still applies to the rehearsal. |
| 153 | [Answer only as far as the evidence goes](software-design/finding-the-question.html#topic-153) | Distinguish a failed check from a missing result. Decide what you can do now and name the smallest check that could change your answer. |
| 154 | [Follow the same object](software-design/relationship-reasoning.html#topic-154) | Follow one print through an art fair. Catch a claim built by combining true facts about two different prints. |
| 155 | [Direction and inverse relationships](software-design/relationship-reasoning.html#topic-155) | Read an arrow aloud in both directions. Work out which verb changes when you swap the two people and which further link would require a new rule. |
| 156 | [Some, all and none](software-design/relationship-reasoning.html#topic-156) | Find an example that supports a claim or a counterexample that defeats it. Check whether two conditions hold for the same object. |
| 157 | [Necessary and sufficient conditions](software-design/relationship-reasoning.html#topic-157) | Distinguish a required check from a guarantee. Change one exception and see exactly which requirements still apply. |
| 158 | [Ordering constraints](software-design/relationship-reasoning.html#topic-158) | Trace which steps must precede others. Try a different sequence to see whether the original order was required or merely possible. |
| 159 | [Find the decision in a conversation](software-design/real-time-reasoning-drills.html#topic-159) | Practise six short conversations. Pick the question that unblocks the next action and explain why another reasonable question can wait. |
| 160 | [Track a changing set of facts](software-design/real-time-reasoning-drills.html#topic-160) | Work through six changes to a relationship or rule. Identify which conclusion changes and which facts you can keep. |

### Pick a route by where you get stuck

- **“I lost the question.”** Start with [151](software-design/finding-the-question.html#topic-151), try one [conversation](software-design/real-time-reasoning-drills.html#topic-159) without a timer and use [146](software-design/design-review-practice.html#topic-146) to ask a question that would change the decision.
- **“I lost track of what belongs to what.”** Try [152](software-design/finding-the-question.html#topic-152) and [154](software-design/relationship-reasoning.html#topic-154). Draw only the relevant arrows. Change one fact in [160](software-design/real-time-reasoning-drills.html#topic-160) and redraw only what changed.
- **“I can see the risk but cannot decide.”** Use [153](software-design/finding-the-question.html#topic-153) to separate unknowns from failures, [115](software-design/operational-risk.html#topic-115) to weigh the exposure and [125](software-design/engineering-decisions.html#topic-125) to set a condition for revisiting the call.

## Following a question as it changes

| ID | Topic | Description |
|---|---|---|
| 161 | [Hidden premises](software-design/changing-questions.html#topic-161) | Hear “Why did the retry charge them twice?” and identify what would establish two settled charges before looking for a cause. |
| 162 | [Questions inside questions](software-design/changing-questions.html#topic-162) | Separate “Can we ship, and if we do, can we undo it?” into decisions. Identify which answer the other depends on. |
| 163 | [Missing comparisons](software-design/changing-questions.html#topic-163) | Turn “Is this slower?” into a precise comparison by naming the baseline, workload and part of the request the speaker cares about. |
| 164 | [Switching the question midstream](software-design/changing-questions.html#topic-164) | Notice when a discussion moves from whether a failure is possible to whether it warrants a fix. Keep the relevant evidence and identify what the new decision needs. |
| 165 | [Recovering after an interruption](software-design/changing-questions.html#topic-165) | Reconstruct the last agreed fact, the branch still under discussion and the pending decision from a short scratch note. Resume without replaying the whole story. |

## Reasoning about rules that interact

| ID | Topic | Description |
|---|---|---|
| 166 | [Scope of a condition](software-design/combining-rules.html#topic-166) | Compare “each invoice needs an approver” with “one approver must approve every invoice”. Draw the smallest batch where the outcomes differ. |
| 167 | [Nested exceptions](software-design/combining-rules.html#topic-167) | Parse a refund rule with a deadline, an extension and an exclusion from that extension. Identify exactly which condition each exception changes. |
| 168 | [Rule precedence](software-design/combining-rules.html#topic-168) | A regional policy permits a refund while an account hold blocks it. Identify the unresolved combination and who can decide which rule wins. |
| 169 | [Constraint propagation](software-design/combining-rules.html#topic-169) | Assign reviewers to cases with expertise, independence and availability requirements. Trace how one absence changes the remaining assignments. |
| 170 | [Minimal conflicts](software-design/combining-rules.html#topic-170) | When no assignment works, isolate a set of requirements that cannot all hold together. Test whether removing any one of them resolves that conflict. |
| 171 | [Restoring feasibility](software-design/combining-rules.html#topic-171) | Compare relaxing a requirement, adding capacity and changing a deadline. Identify which changes make a workable assignment possible and what each one costs. |

## Drawing complicated dependencies

| ID | Topic | Description |
|---|---|---|
| 172 | [Sketching a dependency chain live](software-design/dependency-diagrams.html#topic-172) | Start from one blocked outcome and work backwards. Use named arrows to distinguish “needs approval from”, “reads from” and “must finish before”. |
| 173 | [Dependency matrices](software-design/dependency-diagrams.html#topic-173) | Replace a tangle of arrows with rows and columns. Read across for prerequisites and down for affected consumers, using an explicit direction convention. |
| 174 | [Cycles and release groups](software-design/dependency-diagrams.html#topic-174) | Find components that each require another component to upgrade first. Collapse each cycle into one group and draw where a compatibility change could break it. |
| 175 | [Critical paths and slack](software-design/dependency-diagrams.html#topic-175) | Draw parallel tasks with durations and work backwards from a deadline. Find how much one task can slip before the finish date moves. |
| 176 | [Shared resource constraints](software-design/dependency-diagrams.html#topic-176) | Two tasks can run in parallel on paper but need the same operator. Redraw the schedule and identify which delay additional staff could remove. |
| 177 | [Fault trees](software-design/dependency-diagrams.html#topic-177) | Start with “neither recovery path works”. Use AND and OR branches to identify the smallest combinations of failures, including one dependency shared by both paths. |
| 178 | [Consistency across diagrams](software-design/dependency-diagrams.html#topic-178) | Follow one request ID across a sequence diagram, a state machine and a deployment view. Locate a promised transition that no deployed component can perform. |

## Checking whether a design can keep its promises

| ID | Topic | Description |
|---|---|---|
| 179 | [Safety and liveness](software-design/testing-guarantees.html#topic-179) | Separate “a seat is never sold twice” from “every paid customer eventually gets a seat or a refund”. State the conditions each promise needs. |
| 180 | [Reachable states](software-design/testing-guarantees.html#topic-180) | Model two buyers, one seat and a payment timeout. Separate combinations the system can reach from combinations that merely fit the data fields. |
| 181 | [Checking every transition](software-design/testing-guarantees.html#topic-181) | Start from a valid state and examine each operation that can change it. Find which transition could first violate the seat guarantee. |
| 182 | [Interleavings and counterexamples](software-design/testing-guarantees.html#topic-182) | Interleave two valid booking histories and shorten a failing trace until only the steps needed to reproduce the violation remain. |
| 183 | [Starvation and fairness](software-design/testing-guarantees.html#topic-183) | Explain how the queue can keep moving while one booking waits forever. Identify the scheduling assumption that would allow that booking to progress. |
| 184 | [Checking the model against reality](software-design/testing-guarantees.html#topic-184) | Compare the model with a production trace that includes a manual override or a late callback. Decide whether the implementation broke a rule or the model omitted a permitted action. |

## Quantitative judgement

| ID | Topic | Description |
|---|---|---|
| 185 | [Base rates and false alarms](software-design/quantitative-judgement.html#topic-185) | Count true and false alerts in a fixed population. Distinguish the fraction of incidents detected from the fraction of alerts that represent incidents. |
| 186 | [Updating a belief with evidence](software-design/quantitative-judgement.html#topic-186) | Start with a plausible incident rate and update it after a second check. Trace whether the check provides independent evidence or repeats the first signal. |
| 187 | [Evidence for a rare-event target](software-design/quantitative-judgement.html#topic-187) | Work backwards from a one-in-10,000 reliability target. Ask what a clean pilot of a given size can establish and when repeated trials share the same blind spot. |
| 188 | [Risk over repeated exposure](software-design/quantitative-judgement.html#topic-188) | Translate a per-request rate into the chance that a frequent customer encounters at least one failure. Test how the estimate changes when failures occur in bursts. |
| 189 | [Ranges and sensitivity](software-design/quantitative-judgement.html#topic-189) | Estimate recovery effort using plausible ranges for volume, frequency and handling time. Find which uncertain input could reverse the staffing decision. |
| 190 | [Decision thresholds](software-design/quantitative-judgement.html#topic-190) | Compare the costs of missing a genuine incident and intervening unnecessarily. Find when a noisy warning warrants automatic action, manual review or observation. |

## Causal reasoning

| ID | Topic | Description |
|---|---|---|
| 191 | [Counterfactuals](software-design/causal-reasoning.html#topic-191) | Specify what you want to know about the same traffic had a release never shipped. Identify the closest observable comparison and where it falls short. |
| 192 | [Common causes](software-design/causal-reasoning.html#topic-192) | Draw how customer size could influence both rollout order and latency. Decide which groups would make a fair comparison. |
| 193 | [Mediators](software-design/causal-reasoning.html#topic-193) | A release changes queue wait, which changes response time. Decide when holding queue wait constant would hide part of the effect you want to measure. |
| 194 | [Selection effects](software-design/causal-reasoning.html#topic-194) | A dashboard measures only completed jobs. Trace how a release that causes slow jobs to time out could appear to improve latency. |
| 195 | [Rollouts without random assignment](software-design/causal-reasoning.html#topic-195) | Compare the before-and-after changes at upgraded and unchanged sites. Check whether their earlier trends support using one group to estimate what would have happened to the other. |
| 196 | [Spillover between groups](software-design/causal-reasoning.html#topic-196) | A faster client increases pressure on a database shared with the comparison group. Choose an experiment boundary that makes this interference visible. |

## Choosing which risks to cover

| ID | Topic | Description |
|---|---|---|
| 197 | [Mandatory safeguards](software-design/choosing-safeguards.html#topic-197) | Separate cases where policy or irreversible harm sets a minimum protection level from cases where cost and frequency can guide prioritisation. |
| 198 | [Overlapping safeguards](software-design/choosing-safeguards.html#topic-198) | Map candidate fixes to the incident IDs each would have prevented. Count the additional cases covered by a second fix when the first is already in place. |
| 199 | [Recovery before a deadline](software-design/choosing-safeguards.html#topic-199) | Draw the time spent waiting for detection, a responder, repair and verification. Identify the last moment a manual recovery can still protect the customer. |
| 200 | [Value of more information](software-design/choosing-safeguards.html#topic-200) | Compare making the decision now with spending half a day on a targeted check. Identify which possible results would change the choice and what waiting costs. |
| 201 | [Regret across scenarios](software-design/choosing-safeguards.html#topic-201) | Compare ship, restrict and delay under several plausible futures. Measure how far each choice falls behind the best choice in each future when probabilities are unreliable. |
| 202 | [Choosing a set of fixes on a budget](software-design/choosing-safeguards.html#topic-202) | With two engineering days available, weigh combinations of prevention, detection and recovery. Account for overlapping coverage, implementation dependencies and the risks left exposed. |
| 203 | [When to reopen a decision](software-design/choosing-safeguards.html#topic-203) | Compare a single severe event with a gradual rise in routine failures. Choose a trigger for each and decide how much evidence would justify lifting a temporary restriction. |

## Systems that handle late or corrected facts

| ID | Topic | Description |
|---|---|---|
| 204 | [Effective time and recorded time](software-design/correcting-history.html#topic-204) | Draw two timelines for a contract correction. Distinguish what was valid on the billing date from what the system knew when it issued the invoice. |
| 205 | [Late events and closing a reporting period](software-design/correcting-history.html#topic-205) | Define when a daily total becomes usable, which late arrivals can revise it and how readers learn that the total changed. |
| 206 | [Corrections across dependent records](software-design/correcting-history.html#topic-206) | Follow one corrected price into invoices, reports and payouts. Decide which results can be recomputed and which need an explicit adjustment. |
| 207 | [Replaying historical decisions](software-design/correcting-history.html#topic-207) | Reconstruct why an order was approved using the policy version and inputs available then. Compare that result with a fresh evaluation under today’s rules. |
| 208 | [Backfills alongside live changes](software-design/correcting-history.html#topic-208) | Draw where a historical repair and a live correction can touch the same record. Decide how to protect newer facts and demonstrate that the repair covered the intended population. |

## Explaining evidence at a whiteboard

| ID | Topic | Description |
|---|---|---|
| 209 | [Operational definitions](software-design/whiteboard-evidence.html#topic-209) | Replace “successful” with claims that different records can support. Distinguish accepting an open command from observing the door move. |
| 210 | [Knowledge at each hop](software-design/whiteboard-evidence.html#topic-210) | Draw the request and the evidence returning to the app. Lose one message while holding the physical outcome fixed. |
| 211 | [Ordering uncertain timestamps](software-design/whiteboard-evidence.html#topic-211) | Draw ranges around two recorded times. Calculate the clock error at which the order of an opening and a cancellation becomes ambiguous. |
| 212 | [Distinguishing possible histories](software-design/whiteboard-evidence.html#topic-212) | Use a table of predictions to separate a jam, a rejected command and a lost report. Identify which histories still look identical. |
| 213 | [Drawing a design change](software-design/whiteboard-evidence.html#topic-213) | Keep the same boxes while adding durable reporting. Show a lost acknowledgement and name the obligation that moves to the receiver. |
| 214 | [Whiteboard rehearsal](software-design/whiteboard-evidence.html#topic-214) | Construct a printer sequence from observed messages, check each arrow and explain the risk of a duplicate before proposing a reprint. |

## Working through disagreement

| ID | Topic | Description |
|---|---|---|
| 215 | [Listening for the interest behind a position](software-design/working-through-disagreement.html#topic-215) | Ask what a Friday launch must achieve. Reflect the answer back and leave room for the other person to correct it. |
| 216 | [Making it easier to disagree](software-design/working-through-disagreement.html#topic-216) | Compare three ways to invite objections. Find a missing operational fact without putting a quiet colleague on the spot. |
| 217 | [Disagreeing with a senior decision maker](software-design/working-through-disagreement.html#topic-217) | Change your reply to a sponsor when a cost becomes an unknown or a binding policy. Identify who can accept each trade-off. |
| 218 | [Negotiating scope and workload](software-design/working-through-disagreement.html#topic-218) | Fit a pilot and its follow-up into a real support rota. Change the shift or the scope and state exactly what you can offer. |
| 219 | [Correcting a mistake and giving feedback](software-design/working-through-disagreement.html#topic-219) | Repair a forwarded message about staffing, then practise a private conversation about the misunderstanding. |
| 220 | [Confirmed handoffs](software-design/working-through-disagreement.html#topic-220) | Distinguish a request, a read-back and a verified result. Close a release meeting with an owner, a deadline and a fallback. |

## Order Lab practice

Each topic has a direct **Order Lab** link inside the note. In the reader, choose **Practice** in the lesson toolbar to see every task for the active topic and record progress. The topic numbers here point to background reading. The exercise links open the requirements, including prerequisites, target files and review criteria. Check the [exercise index](practice/order-service/requirements/README.md) for current status. You can trace an existing implementation even when its original TODO is complete.

| Exercise | Related topics | Question to answer before coding |
|---|---|---|
| [015 · Review a batch for finance](practice/order-service/requirements/015-billing-review.md) | 151, 154, 156, 160, 166 | Which order needs attention first, and what proves its document belongs to it? |
| [014 · Model packing progress](practice/order-service/requirements/014-model-packing-progress.md) | 18, 32, 44, 181 | Which state changes can packing accept without changing the sales order? |
| [001 · Reserve stock](practice/order-service/requirements/001-place-orders.md) | 56, 57, 130, 182 | If the order insert fails after stock changes, what must the next buyer see? |
| [002 · Lock inventory](practice/order-service/requirements/002-lock-inventory-adjustments.md) | 22, 58, 181 | Which read must be protected for the audit record to describe the actual change? |
| [003 · Bound carrier calls](practice/order-service/requirements/003-claim-local-capacity.md) | 84, 88, 183 | When should a failing request give up its slot, and which other requests share that limit? |
| [004 · Reject stale edits](practice/order-service/requirements/004-distributed-stock-corrections.md) | 58, 74, 208 | How could a correction from a second instance overwrite a newer value? |
| [005 · Create one invoice](practice/order-service/requirements/005-invoice-idempotency-and-redis-lease.md) | 68, 74, 78, 213 | What can still happen after a lease expires, and which record settles the result? |
| [006 · Normalise suppliers](practice/order-service/requirements/006-normalise-suppliers-and-optimise-orders.md) | 19, 51, 52 | Which supplier facts must change together, and which existing reads must stay stable? |
| [007 · Interpret query plans](practice/order-service/requirements/007-explain-production-order-queries.md) | 54, 55, 90, 163 | Where does the database do the most work to return a single page? |
| [008 · Optimise order filters](practice/order-service/requirements/008-optimise-order-filters-and-indexes.md) | 55, 83 | Which filter and sort combinations benefit from the index, and what does it cost writers? |
| [009 · Paginate changing data](practice/order-service/requirements/009-paginate-order-history.md) | 34, 55, 59 | What happens to an order tied at the page boundary when a new order arrives? |
| [010 · Retrieve related records](practice/order-service/requirements/010-retrieve-related-order-data.md) | 45, 55, 59 | What changes if invoice data moves behind a separate service between the two reads? |
| [011 · Optimise reports](practice/order-service/requirements/011-optimise-product-order-reports.md) | 51, 55, 133 | How could adding a join count an order twice or drop a product with no sales? |
| [012 · Materialize reports](practice/order-service/requirements/012-materialize-product-order-reports.md) | 59, 89, 133, 205 | How old can the result be when a refresh runs late, and what do concurrent readers see? |
| [013 · Cache reports](practice/order-service/requirements/013-cache-product-order-reports.md) | 77, 87, 133 | Can an older read refill the cache after invalidation? What should happen if Redis is unavailable? |
| [016 · Trace the supplier email](practice/order-service/requirements/016-supplier-trace.md) | 2, 6, 7, 9, 10, 11, 12, 13, 14, 19, 20, 21, 24, 25, 141, 177 | Where does the supplier email on Inventory come from, and which failure can hide it through both API instances? |
| [017 · Which stock correction landed?](practice/order-service/requirements/017-lost-correction.md) | 1, 8, 16, 22, 140, 178, 209, 210, 211, 212, 213, 214 | Two operators entered the same quantity and both lost their replies. Does the new stock version identify the winner? |
| [018 · Specify a cancellation cutoff](practice/order-service/requirements/018-cancellation-contract.md) | 4, 5, 17, 18, 23, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 142 | Can support promise a cancellation when a packer and finance may act on the same order? |
| [019 · Replace the demo carrier](practice/order-service/requirements/019-carrier-boundary.md) | 3, 15, 36, 37, 38, 39, 40, 41, 42, 47, 48, 137 | Which part of Order Lab should change when a carrier switches units or a shipping rule changes? |
| [020 · Plan a supplier cutover](practice/order-service/requirements/020-supplier-cutover.md) | 43, 45, 46, 49, 50, 139, 143, 172, 173, 174, 175, 176 | Can a supplier service ship independently if Inventory and the directory each require the other to upgrade first? |
| [021 · Measure order history reliability](practice/order-service/requirements/021-history-sli.md) | 64, 65, 90, 93, 94, 95, 96, 97 | What can the browser prove about a slow history page when the server trace looks fast? |
| [022 · Route a burst of label requests](practice/order-service/requirements/022-carrier-burst.md) | 76, 80, 81, 82, 83, 84, 85, 86, 88, 91, 92, 183 | Can one instance reject a label while another still has a free slot? |
| [023 · Recover a missing label reply](practice/order-service/requirements/023-shipping-recovery.md) | 61, 66, 67, 68, 69, 70, 71, 72, 73, 78, 137, 179, 180, 182, 184 | When is it safe to retry a paid label request after the carrier loses the reply? |
| [024 · Check a report rollout](practice/order-service/requirements/024-report-rollout.md) | 98, 99, 100, 101, 102, 105, 106, 133, 139 | Could the V1 and V2 grand totals agree while finance receives the wrong figures? |
| [025 · Restore a corrected supplier directory](practice/order-service/requirements/025-supplier-recovery.md) | 52, 53, 60, 62, 63, 75, 79, 89, 103, 104, 138, 204, 205, 206, 207, 208 | Which destination was known at dispatch, and can the restored directory safely send again? |
| [026 · Recover the stock question](practice/order-service/requirements/026-recover-the-stock-question.md) | 107, 109, 111, 144, 145, 146, 149, 151, 152, 153, 159, 160, 161, 164, 165 | The low-stock warning disappeared. Can you promise a new order while a picker waits for an existing one? |
| [027 · Assign independent reviewers](practice/order-service/requirements/027-assign-independent-reviewers.md) | 134, 154, 155, 156, 157, 158, 166, 167, 168, 169, 170, 171 | Can each invoice receive an independent review in time after a reviewer calls in sick? |
| [028 · Price a missed document](practice/order-service/requirements/028-price-a-missed-document.md) | 113, 114, 115, 116, 125, 185, 186, 187, 188, 189, 190, 199 | Can support cover one missing invoice document in ten thousand when several go missing before close? |
| [029 · Buy label safeguards](practice/order-service/requirements/029-buy-label-safeguards.md) | 108, 112, 117, 118, 119, 120, 121, 122, 123, 124, 127, 147, 148, 197, 198, 200, 201, 202, 203 | Which protections would you fund before a carrier pilot if you had two engineering days? |
| [030 · Audit a history rollout](practice/order-service/requirements/030-audit-history-rollout.md) | 110, 163, 191, 192, 193, 194, 195, 196 | Did the alternative history query help operators, or did slower requests disappear from the dashboard? |
| [031 · Hand off a report pilot](practice/order-service/requirements/031-handoff-the-report-pilot.md) | 126, 150, 162, 215, 216, 217, 218, 219, 220 | What can you promise two depots when Friday’s report pilot lacks confirmed support cover? |
| [032 · Preview a partial refund](practice/order-service/requirements/032-refund-preview.md) | 131, 155, 157, 168 | Can support promise MYR 17 back when a provider callback appears twice? |
| [033 · Resume a private export](practice/order-service/requirements/033-report-delivery.md) | 128, 132, 78, 104 | What can a worker do after uploading a frozen report and losing the reply? |
| [034 · Rebuild supplier search](practice/order-service/requirements/034-catalog-rebuild.md) | 135, 136, 208 | Can an older product record still appear in the previous supplier’s search results? |
| [035 · Allocate the last pickup slot](practice/order-service/requirements/035-pickup-slot.md) | 129, 181, 75 | What happens when a confirmation starts before a hold expires but reaches the store after a new hold commits? |

## Planned paths

Topics 221–236 are outlines. Try the linked lessons above for practice you can do now.

- [Testing an argument](#testing-an-argument) · 221–224
- [Explaining data visually](#explaining-data-visually) · 225–228
- [Coordinating across teams](#coordinating-across-teams) · 229–232
- [Coaching another engineer](#coaching-another-engineer) · 233–236

### Testing an argument

- **221 · Converging reasons.** Draw two independent reasons for keeping a fallback. Withdraw one reason and check whether the decision still holds.
- **222 · Joint premises.** A proposal needs both a safe retry and an observable result. Contrast that argument with two reasons that each suffice on their own.
- **223 · Analogy under stress.** Someone compares a payout to an email send. Identify which properties transfer and the first difference that changes the decision.
- **224 · False alternatives.** Challenge “ship everything or miss Friday” by testing a restricted scope against the actual deadline and launch promise.

### Explaining data visually

- **225 · Honest scales.** Plot the same incident counts on two axes. Decide which view helps someone assess magnitude and which reveals a small change.
- **226 · Drawing distributions.** A median improves while the slowest requests get worse. Choose a plot that lets a support engineer see who was affected.
- **227 · Annotating a timeline.** Align deployment markers with incident evidence and missing intervals. Make it possible to see a coincidence without claiming causation.
- **228 · Displaying uncertainty.** Draw a forecast with a plausible range and a capacity limit. Explain how to read the crossing without inventing a precise failure date.

### Coordinating across teams

- **229 · Finding the decision owner.** Map advisers, implementers and approvers for a schema change that spans teams. Locate a missing authority before scheduling the release.
- **230 · Establishing shared vocabulary.** Compare what billing and fulfilment mean by “cancelled” on one order and write a translation both teams can test.
- **231 · Negotiating a dependency.** Ask another team for an interface change with room for a smaller alternative. Explain the consequence of each delivery date.
- **232 · Asynchronous decisions.** Leave an actionable decision request for another time zone. Specify what can continue while waiting and how to record an objection.

### Coaching another engineer

- **233 · Diagnosing a mental model.** Ask a colleague to predict a query result before suggesting a fix. Use the answer to locate the first misunderstanding.
- **234 · Giving a useful hint.** Choose between showing an observation, asking a leading question and demonstrating one step. Leave the next decision to the learner.
- **235 · Reviewing a change constructively.** Separate a blocking correctness issue from an optional style preference. Give each comment a concrete example and a reason.
- **236 · Checking transfer.** Change the input and ask the learner to explain the result independently. Identify which part of the explanation still depends on your original example.
