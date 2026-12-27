# Learning notes

Visual notes on software engineering, system design and technical decisions. Browse the [note index](#note-index) or practise with [Order Lab](#practice-workspace).

## [Software engineering learning path](learning-path.md)

**[220 available topics](learning-path.md)** span 46 lessons. To read them offline, open the [HTML reader](learning-path.html), choose **Download raw file** on GitHub and open the saved file in a browser. Choose **Show all 10** to see the [short routes](learning-path.md#short-routes) or search by topic number. Each route gives you something to draw or decide. At the last topic, choose **Follow-up** and try answering before revealing a sample reply.

**Start with a decision.** In **36**, change a discount to see why checkout and the receipt disagree. In **44**, advance packing and payment independently. In **56**, lose the reply after a commit. Each walkthrough links to the full technical notes. The **Reference guides** menu opens six additional guides on SQL, file storage, repository architecture, thread pools, Java agents and LRU caches. These are available offline and carry no progress requirement.

**Try this in ten minutes.** Open **Recover the thread** and try topic **165**. When the interruption arrives, name the last fact you trust, the branch still open and the decision you owe. Later, use **214** to practise drawing from scratch or **220** to close a meeting with a confirmed handoff.

**Read a diagram both ways.** In **115**, raise traffic, then slow down support. Which limit does each change threaten? In **160**, follow a parcel through a depot swap and name the facts that survive. The diagrams work offline. Where a note offers **SVG source**, the reader lets you download the drawing and edit it.

**Track your learning.** Choose **In progress**, **Review** or **Done** beside a topic or exercise. The numbered selector inside a lesson updates that topic. Use **Progress** to find your next review, filter by subject and see separate totals for topics and Order Lab. Only your choices count. Future outlines are excluded.

Progress stays in this browser. Use **Progress → Export progress** before replacing the file or moving devices, then **Import** in the new copy. Backups include personal recall cards and their schedules. Keep them private. Bookmarks, scratch answers and chats stay out of the backup.

**Practise from a note.** Click a numbered **Order Lab** link under the introduction. In the reader, **Practice** in the toolbar also opens the exercises for the selected topic. Try the prompt, expand **Check your reasoning**, then choose **Full brief** or the linked worksheet or source file. Close the panel to continue with your work intact. The prompt works offline. The external files open on GitHub.

Use **Saved** for bookmarks. On the **Practice** tab, search `026` for an exercise or `topic 165` for all exercises related to a topic. Topic and exercise progress are independent.

| What you want to practise | Route in the reader | Topics |
|---|---|---|
| Identify the question and track changing facts | [Find the question](learning-path.md#logical-thinking-in-real-time) | 151 → 152 → 154 → 159 → 160 |
| Draw a system and trace a request | [Draw a system](learning-path.md#system-diagrams-and-visual-expression) | 09 → 13 → 14 → 16 → 24 |
| Decide whether a rare failure warrants a fix | [Weigh a risk](learning-path.md#engineering-judgement-and-decision-making) | 114 → 115 → 121 → 125 |
| Resume after an interruption | [Recover the thread](learning-path.md#following-a-question-as-it-changes) | 161 → 162 → 164 → 165 |
| Follow several related conditions | [Untangle rules](learning-path.md#reasoning-about-rules-that-interact) | 166 → 167 → 168 → 169 → 170 |
| Explain a disputed outcome at a whiteboard | [Draw the evidence](learning-path.md#explaining-evidence-at-a-whiteboard) | 172 → 178 → 209 → 210 → 214 |
| Decide whether rollout evidence is enough | [Test a rollout](learning-path.md#choosing-which-risks-to-cover) | 185 → 187 → 194 → 198 → 202 |
| Work through disagreement without losing the decision | [Handle pushback](learning-path.md#working-through-disagreement) | 215 → 216 → 217 → 218 → 220 |
| Reconstruct a diagram when a rule changes | [Rebuild a model](learning-path.md#technical-modelling-fundamentals) | 04 → 09 → 19 → 160 |
| Respond to a surprise question in a review | [Defend a decision](learning-path.md#technical-communication-and-real-time-reasoning) | 151 → 146 → 115 → 147 → 165 |

### [16 planned topics](learning-path.md#planned-paths)

The **Planned** tab contains outlines for testing arguments, explaining data visually, coordinating across teams and coaching another engineer. Topics 221–236 are excluded from completion totals.

### Extend a lesson

- `/learn path 09` requests a refinement of the diagram fundamentals lesson.
- `/learn-local path 09` refines the lesson locally and leaves the changes unstaged.
- `/learn path 115 — focus on when manual recovery is enough` narrows the decision to study.
- `/learn-deep path 16` uses NotebookLM to research sequence diagrams and build an interactive site.

See [how to capture a topic](#capture-a-topic) or the [learning queue](#learning-queue) for other work. After editing a numbered lesson or the path, [rebuild the reader](tools/reader/README.md) and run `python3 tools/reader/build.py --check` to catch stale content and broken links.

### Remember a correction

Open **Recall** in any topic or exercise. Answer the question without looking back, then choose **Check my answer**. Identify what you can do unaided, from recognising an idea to defending a decision. **I remembered** schedules another attempt after 1, 3, 7, 14 and then 30 days with successive successes. **Try again tomorrow** restarts the sequence. Your completion status stays separate.

To keep feedback from a mock interview, choose **Add my own correction** on the relevant topic. Copy the cue and correction from the debrief. For example, a cue might ask “If one export in 10,000 stalls, when would I block the release?” A useful correction is “Check whether one affected customer could miss a hard deadline, even if the average workload is small.” Use **Progress → Review schedule** to revisit saved cards. The reader shows what is due when you return. It cannot read your chats or send reminders.

### Choose a practice command

In **Recall → Practise this in Codex**, pick what you want to practise and copy the command. Paste it in Codex with this repository open. The command includes the topic number or exercise title. Personal corrections stay in the reader unless you choose to share them.

| When you get stuck | Try in Codex |
|---|---|
| I lose the real question in a long explanation. | [`/drill path 151`](.agents/skills/drill/SKILL.md) |
| I can read the diagram but cannot draw it. | [`/draw path 04`](.agents/skills/draw/SKILL.md) |
| I need to defend a decision about a small risk. | [`/challenge path 115`](.agents/skills/challenge/SKILL.md) |
| I want to rehearse an incident or design meeting. | [`/simulate a delayed payment callback`](.agents/skills/simulate/SKILL.md) |
| I want to recall an earlier correction in a new case. | [`$review path 67`](.agents/skills/review/SKILL.md) |
| I want an independent critique of a lesson. | [`/learn-review path 04`](.agents/skills/learn-review/SKILL.md) |

Use `$review` for learning recall if your client reserves `/review` for code. In a short session, try a due card, work through one new case and close by repeating the correction in your own words.

### Try a mock interview

Use [`/interview`](.agents/skills/interview/SKILL.md) in Codex to practise a decision under questioning. A short round follows one case through three answers. Each follow-up depends on your last answer. You can ask for missing facts, sketch your design with arrows or revise a decision as the evidence changes.

```text
/interview path 115
/interview senior backend system design — let me draw the payment flow first
$interview behavioural — a production incident I handled
```

Say **hint** for a small cue or **debrief** to end the round and review your reasoning. Ask for **coaching** to get feedback after each answer. The interview stays in chat and leaves your progress unchanged.

## Practice workspace

All 220 topics link to at least one of the [35 Order Lab exercises](learning-path.md#order-lab-practice). A scenario can test several skills. Pick the part that matches the topic you’re working on. Exercises 016–035 add 15 worksheets, four Python tasks with sample inputs and one Java decision policy.

| Try this | Open the exercise | What to produce |
|---|---|---|
| Recover after an interruption | [026 · Recover the stock question](practice/order-service/requirements/026-recover-the-stock-question.md) | Answer a buyer, take a twelve-word note, then handle a new dispatch question. |
| Draw from evidence | [017 · Which stock correction landed?](practice/order-service/requirements/017-lost-correction.md) | Draw two possible timelines, then check a late receipt. |
| Decide whether a rare risk warrants a delay | [028 · Price a missed document](practice/order-service/requirements/028-price-a-missed-document.md) | Give a recommendation and test it against the finance cutoff. |
| Investigate slow pages | [021 · Measure order history reliability](practice/order-service/requirements/021-history-sli.md) | Classify the supplied browser evidence and compare it with a server trace. |
| Implement a business rule | [032 · Preview a partial refund](practice/order-service/requirements/032-refund-preview.md) | Reconcile duplicate provider events before promising a refund. |

For hands-on reasoning, try [015 — Can finance file this batch?](practice/order-service/requirements/015-billing-review.md). In **Invoices**, follow each order to its own invoice and document, then decide which order needs attention first. The exercise includes optional sample data and one policy method to complete.

The [Order Lab workspace](practice/order-service/README.md) includes a React frontend, two Spring API instances, PostgreSQL and Redis. See its [design document](practice/order-service/docs/design.md) and [runbook](practice/order-service/docs/runbook.md). From `practice/order-service/`, use `./scripts/init-env.sh` and `docker compose --profile app up -d --build --wait`, or the documented rootless runner. Open **http://localhost:5173**.

## Note index

Use this index to find likely matches, then search the relevant notes for detail. It is a discovery aid, not a substitute for checking the current files.

| Category | Note | Scope | Key concepts and synonyms |
|---|---|---|---|
| Java | [Java agents](java/java-agents.md) | Agent startup, bytecode instrumentation, and execution coverage. | JVM, premain, agentmain, transformer, JaCoCo, probes |
| Java | [Database transactions and Spring @Transactional](java/database-transactions-and-spring-transactional.md) | Database guarantees, concurrency, recovery, and Spring transaction boundaries. | ACID, MVCC, WAL, isolation, locking, rollback, propagation, outbox, JPA |
| Java | [Concurrency and thread pool design](java/concurrency-and-thread-pool-design.md) | Shared-state correctness, lock selection and CAS, executor capacity, priority scheduling, overload, and task lifecycle. | threads, CAS, mutex, read-write locks, optimistic locking, semaphores, contention, queues, priority, backpressure, deadlock, virtual threads |
| Production | [Production request lifecycle](production/production-request-lifecycle.md) | Request latency boundaries, telemetry, and investigation of slow requests. | logs, metrics, traces, spans, critical path, percentiles, p95, OpenTelemetry, OTLP, Jaeger, Tempo |
| Production | [File systems, OSS, NAS, and production file handling (interactive site)](production/file-systems-oss-nas-and-production-file-handling.html) | Interactive deep-research site covering local POSIX/VFS and block storage vs NAS (NFS/EFS/SMB) vs OSS/S3, control/data plane separation, presigned URLs, multipart uploads, OWASP file security, Java AWS SDK v2 patterns, failure modes, flashcards, and scored quiz. | filesystem, VFS, inode, POSIX, EBS, NAS, NFS, EFS, SMB, OSS, S3, presigned URL, multipart upload, CDN, OWASP, magic bytes, Zip Slip |
| Software design | [Separation of concerns, coupling, and cohesion](software-design/separation-of-concerns-coupling-and-cohesion.md) | Responsibility ownership, abstraction, dependencies, and boundaries that contain change. | information hiding, contracts, adapters, pricing, refactoring |
| Software design | [Domain-driven design (Order Lab)](software-design/domain-driven-design.md) | Follow one illustrated order through Sales, Fulfillment and Billing, then model packing progress with an aggregate, ports and read projections in Exercise 014. | DDD, bounded context, aggregate, ports and adapters, fulfillment, packing, read models |
| Software design | [Repository architecture and design patterns (interactive site)](software-design/repository-architecture-and-design-patterns.html) | Interactive deep-research site with 4-level architecture explorer, scorecard sliders, failure-mode case studies, dual-write/walkthrough views, context map, flashcards, and scored quiz. | monorepo, polyrepo, modular monolith, microservices, hexagonal, vertical slice, DDD, context mapping, ACL, CQRS, transactional outbox |
| Software design | [State machines and business workflows](software-design/state-machines-and-business-workflows.md) | Business states, submission eligibility, guarded concurrent transitions, and compensation. | state machine, guards, invariants, resubmission, optimistic locking, saga, orchestration, choreography |
| Software design | [Reliable asynchronous operations](software-design/reliable-asynchronous-operations.md) | Safe repetition, durable waiting, and recovery of external operations across failures. | unknown outcomes, retries, idempotency, reconciliation, operation identity, leases, generations, inbox, outbox |
| Software design | [Concurrency across application instances](software-design/distributed-concurrency.md) | Shared authority, version checks, durable idempotency, and temporary ownership across separate processes. | distributed concurrency, optimistic locking, stale writes, replicas, Redis, leases, fencing, idempotency, unique business keys |
| Database | [Database design and SQL optimization (interactive site)](database/database-design-and-sql-optimization.html) | Interactive deep-research site covering normalization (1NF–BCNF), expand/contract migrations, partitioning vs sharding, EXPLAIN (ANALYZE, BUFFERS), B-tree indexes, production SQL + JdbcTemplate patterns, keyset pagination, materialized views, Redis cache-aside, flashcards, and scored quiz. | 1NF, 2NF, 3NF, BCNF, functional dependency, partitioning, sharding, Citus, EXPLAIN, BUFFERS, sargability, composite index, keyset pagination, EXISTS, fan-out, materialized view, Redis cache-aside, N+1 |
| Database | [Database design and SQL optimisation · Visual Notes](database/database-design-and-sql-optimization-native.html) | Trace an index lookup, change the data and compare measured PostgreSQL plans for the same five library loans. | Normalisation, B-trees, EXPLAIN, joins, keyset pagination, sharding, cache races, quiz |
| Software design | [Technical modelling fundamentals](software-design/technical-modelling-fundamentals.html) | Draw a darkroom booking and test the model with interactive diagrams of retries, no-shows, competing claims and stale reads. | 01–08, systems thinking, abstraction, domains, dependencies |
| Software design | [Drawing systems from a blank page](software-design/drawing-systems.html) | Draw the first arrow of a bike return, then use two traces to locate a stale fare. | 09–11, 24–25, layout, notation, review, reverse engineering |
| Software design | [C4 system views](software-design/c4-system-views.html) | Zoom from the people using a report service to the components that publish a private file. | 12–15, context, containers, components, C4 |
| Software design | [Behaviour diagrams](software-design/behaviour-diagrams.html) | Draw one seat booking four ways to explain a lost reply, a waiting branch and two competing buyers. | 16–18, 22, sequence, activity, state, timing |
| Software design | [Data, deployment and process diagrams](software-design/data-deployment-process-diagrams.html) | Trace a camera pickup through historical records, personal data, deployment failures and a carrier deadline. | 19–21, 23, ERD, data flow, deployment, BPMN |
| Software design | [From a request to a testable contract](software-design/requirements-to-contracts.html) | Trace a disputed claim through acceptance tests, conflicting rules and a recoverable API. | 26–35, requirements, invariants, decision tables, specification |
| Software design | [Architecture boundaries](software-design/architecture-boundaries.html) | Trace a library feature across layers, ports, modules and separate deployments. | 40–43, layered, hexagonal, modular monolith, microservices |
| Software design | [Designing for change](software-design/architecture-evolution.html) | Decide where to split a system and how to evolve it while serving users. | 45–50, service boundaries, events, design patterns, extensibility, anti-patterns |
| Database | [Choosing and operating storage](database/choosing-and-operating-storage.html) | Follow an authoritative record from storage selection to page I/O, retention and a live migration. | 52–54, 62–63, ownership, database internals, schema evolution |
| Production | [Network requests and retries](production/network-requests-and-retries.html) | Trace a transcript request through the network, asynchronous completion and a retry budget. | 64, 66, 69, DNS, HTTP, TLS, deadlines, backoff |
| Production | [Queues and delivery guarantees](production/message-queues-and-delivery.html) | Track a meal voucher through acknowledgement, duplicate delivery and backlog recovery. | 70–71, broker, queue, replay, external effects |
| Production | [From an alert to an incident review](production/alerts-and-incidents.html) | Replay a label service incident, compute an error budget and analyse GitHub’s October 2018 outage. | 94–97, SLI, SLO, SLA, troubleshooting, postmortem |
| Production | [Change control and safe releases](production/release-safety.html) | Test rail refund compatibility, deployment strategies, staged exposure and rollback decisions. | 98–102, API versions, flags, migration, rollout gates, recovery |
| Database | [Consistency and recovery](database/consistency-and-recovery.html) | Follow competing transactions, replica visibility, data placement and the outcome of a distributed commit. | 57–61, isolation, locking, consistency, replication, partitions |
| Production | [Operating through failures](production/operating-through-failures.html) | Test newsroom ordering, failing dependencies, degraded access and a recovery rehearsal. | 75–77, 79, clocks, circuit breaker, bulkhead, RPO, RTO |
| Production | [Performance and capacity](production/performance-and-capacity.html) | Size a race gallery, predict its bottlenecks and trace resource use as demand grows. | 80–86, latency, throughput, queueing, scaling, load balancing |
| Production | [Security and release readiness](production/operational-readiness.html) | Trace a payslip through access checks, data copies, test boundaries and recovery decisions. | 103–106, authorisation, privacy, testing strategy, incident handoff |
| Production | [Performance in practice](production/performance-in-practice.html) | Choose caching, overload and processing policies, investigate a slowdown and compare costs under load. | 87–92, cache, backpressure, stream, profiling, test, infrastructure cost |
| Software design | [Engineering reasoning](software-design/engineering-reasoning.html) | Test competing explanations and measure how clustered failures affect incident counts and recovery work. | 107–113, first principles, causality, selection bias, frequency |
| Software design | [Risk and rare failures](software-design/operational-risk.html) | Test a release against support capacity and deadlines. Follow the effect of a blocked worker through a shared pool. | 114–117, prioritisation, FMEA, blast radius |
| Software design | [Decisions under uncertainty](software-design/engineering-decisions.html) | Compare responses to a lost admission reply and decide when future savings justify fixing a workaround. | 118–127, trade-offs, bias, technical debt, reversibility |
| Software design | [Transactional system design](software-design/transactional-system-design.html) | Design repair shop workflows from private exports and stock changes to refunds and delegated approvals. | 128–134, applied design, booking, inventory, payment, reporting |
| Software design | [Technical explanations and design records](software-design/technical-writing.html) | Present a stale sensor reading, trace it across views and specify the decision precisely. | 140–143, walkthrough, ADR, audience, writing |
| Software design | [Thinking under pressure in a design review](software-design/design-review-practice.html) | Sketch who can authorise a handover and defend five lending decisions as evidence changes across two depots. | 144–150, clarifying questions, uncertainty, design review |
| Software design | [Platform system design](software-design/platform-system-design.html) | Design a search index, tenant boundaries, external adapters and audit history while replacing a legacy system. | 135–139, search, multi-tenancy, integration, audit, modernisation |
| Software design | [Finding the real question](software-design/finding-the-question.html) | Trace a last-minute equipment swap and decide whether a rehearsal can start. | 151–153, scope, relevance, time, missing evidence |
| Software design | [Reasoning about relationships](software-design/relationship-reasoning.html) | Test claims about prints at an art fair by tracing identity, direction, rules and order. | 154–158, quantifiers, necessary and sufficient conditions, dependencies |
| Software design | [Real-time reasoning drills](software-design/real-time-reasoning-drills.html) | Practise finding the decision and updating a conclusion in twelve short scenarios. | 159–160, attention, changing facts, short practice |
| Software design | [Following a question as it changes](software-design/changing-questions.html) | Trace a ticket complaint through three ledgers, a release decision, a performance comparison and an interruption. | 161–165, premises, baselines, reframing, recovery |
| Software design | [Reasoning about rules that interact](software-design/combining-rules.html) | Test who can approve an invoice or a refund, then recover a feasible reviewer assignment. | 166–171, quantifiers, exceptions, precedence, constraints, conflicts |
| Software design | [Drawing complicated dependencies](software-design/dependency-diagrams.html) | Prepare a museum opening with a dependency matrix, a timed plan, a fault tree and an audit of the deployed system. | 172–178, cycle, critical path, slack, staffing, shared failure |
| Software design | [Checking whether a design can keep its promises](software-design/testing-guarantees.html) | Use two buyers and one seat to find a broken promise, then check the model against a production trace. | 179–184, safety, liveness, states, interleavings, fairness |
| Software design | [Quantitative judgement](software-design/quantitative-judgement.html) | Measure how much a warning or a clean pilot tells you and when it justifies intervention. | 185–190, base rate, conditional probability, confidence, sensitivity, thresholds |
| Software design | [Causal reasoning](software-design/causal-reasoning.html) | Test a rollout claim against missing outcomes, pre-existing differences and shared infrastructure. | 191–196, counterfactual, confounding, mediators, selection, spillover |
| Software design | [Choosing which risks to cover](software-design/choosing-safeguards.html) | Choose a set of safeguards under a deadline and budget, count overlapping coverage and set review triggers. | 197–203, manual recovery, value of information, regret, risk budget |
| Software design | [Systems that handle late or corrected facts](software-design/correcting-history.html) | Reconstruct decisions made before a correction and trace what changes in reports and dependent records. | 204–208, effective time, recorded time, closing periods, replay, backfill |
| Software design | [Explaining evidence at a whiteboard](software-design/whiteboard-evidence.html) | Sketch what a locker opening proves, reason about imprecise clocks and draw a printer trace from scratch. | 209–214, operational definitions, knowledge, competing histories, design changes |
| Software design | [Working through disagreement](software-design/working-through-disagreement.html) | Practise a release meeting with a senior sponsor and negotiate a pilot that the support rota can cover. | 215–220, soft skills, listening, disagreement, negotiation, feedback, handoffs |
| LeetCode | [146. LRU Cache](leetcode/146-lru-cache.md) | Cache recency, preserved Java attempts, and an efficient reference solution. | least recently used, eviction, HashMap, doubly linked list, LinkedHashMap |

## Turn learning into practice

Use `$exercise` or `/exercise` to prepare a focused exercise for the topic you are discussing. You can also supply a topic, as in `/exercise Docker networking`. If the conversation has no clear topic, Codex asks for one. Codex prepares the surrounding application and marks the implementation gaps with inline TODOs for you to complete. Reuse the [order service](practice/order-service/README.md) where it fits; additional applications and microservices are allowed when a topic needs them.

Browse the [requirements index](practice/order-service/requirements/README.md) for setup, tasks and review status. For transaction boundaries and stock reservations, start with [001 — Place orders without overselling](practice/order-service/requirements/001-place-orders.md).

## Learning queue

| Topic | Planned scope | Timing |
|---|---|---|
| Versioning and change control | V1→V2 rollout, API/schema compatibility, feature flags, staged traffic, expand/contract migrations, rollback and release evidence | After the SQL optimisation track; no calendar reminder scheduled |

## Capture a topic

To capture a topic, send a prompt in this repository:

```text
/learn Docker networking
```

You can include what you learned, questions, examples, or source links:

```text
/learn Docker networking — add an explanation of bridge networks and container DNS
```

The workflow searches existing notes first and improves a matching note with new information. For a new topic, it creates the note directly in an appropriate category with a descriptive filename. Include a preferred location or ask for a preview if desired. By default, `/learn` prepares the note and understanding questions, validates them, then commits and pushes the learning changes. This also applies to follow-up note refinements without another `/learn`. Exercise changes and learner solutions stay local unless you explicitly request publication. You can request local-only work or review before publication.

Categories are created as needed, for example `devops/docker-networking.md` or `programming/python-generators.md`. No category structure is imposed in advance.

For a visual HTML lesson you can open offline, use the [learn-local skill](.agents/skills/learn-local/SKILL.md). It works from local material and keeps the lesson, related index edits and follow-ups in your checkout. It skips NotebookLM, staging, commits and pushes. Open the resulting HTML file directly in a browser.

```text
/learn-local backpressure — show what happens as a slow consumer falls behind
$learn-local path 115 — change the impact while keeping the failure rate fixed
```

`/learn --local` and `$learn --local` select the same workflow.

For a deeper research pass using Gemini Notebook (`notebooklm-mcp-cli`) that runs Deep Research, uses **"Build a site"** to create interactive learning material, and downloads the site locally into a category folder (without creating a separate Markdown note), use `/learn-deep`:

```text
/learn-deep Docker networking — focus on bridge vs overlay failure modes and build an interactive packet-flow walkthrough
```

Codex discovers these repository skills including [learn](.agents/skills/learn/SKILL.md), [learn-local](.agents/skills/learn-local/SKILL.md), [learn-deep](.agents/skills/learn-deep/SKILL.md) and [exercise](.agents/skills/exercise/SKILL.md). Use the full command or select a skill through `/skills`. If a new skill does not appear, restart Codex. See the [repository instructions](AGENTS.md) for how each command works.
