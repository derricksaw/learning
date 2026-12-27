# Java agents — purpose, lifecycle, and use cases

[**Trace a class from loading to a live method call →**](assets/java-agents/walkthrough.html)

A **Java agent is a JAR extension running inside the application’s JVM**. It can add observation to supported code without editing each method: tracing, coverage, or diagnostics depend on the particular agent.

For a production tracing example, see [what the Java tracing agent can see](../production/production-request-lifecycle.md#java-instrumentation).

Think of adding measuring points to a machine before it starts. The points record later activity; installing them is not the activity itself. Unlike an ordinary library call, agent startup uses a JVM-recognized entry point. Putting a JAR on the classpath alone does not activate it. The analogy describes instrumentation; agents can also perform other supported work.

## Startup and premain

```bash
java -javaagent:agent.jar -jar application.jar
```

For this launch mode, the agent JAR manifest identifies its entry class through `Premain-Class`. The JVM invokes that class's `premain` before the application's `main`. Think of it as the agent's initialization entry point. [Java agent startup specification](https://docs.oracle.com/en/java/javase/25/docs/api/java.instrument/java/lang/instrument/package-summary.html)

<details>
<summary>Expand manifest, entry-point signature, and options</summary>

An illustrative manifest entry:

```text
Premain-Class: example.MonitoringAgent
```

The usual entry point signature is:

```java
public static void premain(String agentArgs, Instrumentation instrumentation)
```

`Instrumentation` is from `java.lang.instrument`. The JVM supplies this object, allowing the agent to register class transformers and use supported instrumentation operations. `agentArgs` carries options from the launch command. The one-argument `premain(String agentArgs)` form is also supported. [Startup signatures](https://docs.oracle.com/en/java/javase/25/docs/api/java.instrument/java/lang/instrument/package-summary.html)

Agent options can be supplied as `-javaagent:agent.jar=options`. The JVM passes the options string to `premain`; the individual agent decides how to interpret it.

</details>

```mermaid
sequenceDiagram
    participant J as JVM
    participant A as Java agent
    participant P as Application
    J->>A: Invoke premain with options and Instrumentation
    A->>J: Register class transformer
    Note over A: Initialize agent-specific components
    A-->>J: Initialization returns
    J->>P: Invoke main
    Note over J,P: During execution, supported classes load
    J->>A: Offer class bytes to transformer
    A-->>J: Return modified bytes or leave unchanged
    J->>P: Execute loaded code
    Note over P: Inserted hooks run when instrumented code executes
```

This diagram illustrates classes loaded after application startup. Class loading and transformation can also occur during initialization.

`premain` initializes once; the transformer and inserted hooks keep working afterward. You normally configure an existing agent rather than implement this machinery yourself.

Some JVMs support loading an agent into a running process. That mode uses `Agent-Class` in the manifest and the `agentmain` entry point. Availability and configuration depend on the JVM and runtime policy. [Dynamic agent startup](https://docs.oracle.com/en/java/javase/25/docs/api/java.instrument/java/lang/instrument/package-summary.html)

| Mode | Entry point | Typical use |
|---|---|---|
| Startup through `-javaagent` | `premain` | Configure observation from application launch |
| Attachment to a running JVM | `agentmain` | Add supported diagnostics after launch |

## JVM instrumentation

**JVM instrumentation** is the process of adding observation code to the bytecode executed by the JVM. Java's **`Instrumentation` interface** gives an agent access to services that enable this process. The interface itself does not calculate coverage or measure latency.

Follow the handoff: **agent registers transformer → JVM offers class bytes → transformer returns bytes → inserted hooks run later**.

![One transformation at class load can add code that runs on many later calls.](assets/java-agents/load-and-run.svg)

Does the JVM call the transformer on every method invocation? · [SVG source](assets/java-agents/load-and-run.svg)

<details>
<summary>Show answer</summary>

No. In this example the transformer changes the class bytes at load time. Invocations execute the inserted instructions later. Redefinition and retransformation are separate events.

</details>

The responsibilities are distinct:

| Component | Responsibility |
|---|---|
| JVM | Load classes and execute bytecode |
| Java agent | Initialize additional capabilities |
| `Instrumentation` API | Provide access to JVM instrumentation services |
| Class transformer | Inspect class bytes and return modifications when needed |
| Inserted hooks | Perform agent-specific behavior when the application executes |

A transformer works on compiled instructions from a `.class` file. It can change the bytes the JVM loads while leaving the original JAR and Java sources intact.

### Attach after traffic has started

A new agent wants to log entry to `quote()`. Call A is already inside the method. The agent registers a transformer, then call B enters the same loaded class. **Which calls will log an entry?** Assume registration is the agent’s only action so far.

<details>
<summary>Show answer</summary>

Neither. A already passed the entry point. B uses the same class definition as A. Registering a transformer gives it a chance to handle future class loads, with no automatic revisit of this class.

Now let the agent **successfully retransform** the class with the entry hook before B starts. B logs an entry. A finishes in its original method body. An active invocation keeps its old bytecode even if the JVM installs a new definition while it runs.

</details>

If a restart is possible and the first quote matters, install the transformer at startup before the class loads. For live diagnostics, check the JVM and agent support retransformation, the class is modifiable and the transformer participates in retransformation. Confirm the change with a new known call. An attach message alone tells you little about coverage. [Instrumentation.retransformClasses](https://docs.oracle.com/en/java/javase/25/docs/api/java.instrument/java/lang/instrument/Instrumentation.html#retransformClasses(java.lang.Class...))

## Common use cases

| Use case | What the agent adds | Practical question |
|---|---|---|
| Tracing and application monitoring | Operation timing, context propagation, telemetry export | Which dependency dominates this request? |
| Test coverage | Execution probes | Which code paths did tests exercise? |
| Performance investigation | Targeted execution measurements | Which instrumented operations are expensive? |
| Runtime diagnostics | Inspection or extra recording | What is happening inside the running application? |
| Behavior modification | Additional checks or logic around selected methods | Can a shared policy be applied without editing every caller? |

The concrete agent determines the measurement technique and detail. [Instrumentation API](https://docs.oracle.com/en/java/javase/25/docs/api/java.instrument/java/lang/instrument/Instrumentation.html)

For tracing, the OpenTelemetry Java agent records supported HTTP and database operations. [OpenTelemetry agent](https://opentelemetry.io/docs/zero-code/java/agent/)

## Real-life example: JaCoCo test coverage

JaCoCo uses the general agent mechanism to answer **which code executed during a test run?** Its probes record execution rather than request duration.

```bash
java -javaagent:jacocoagent.jar=destfile=coverage.exec -jar application.jar
```

Here, `destfile=coverage.exec` tells JaCoCo where to write execution data. This command assumes a downloaded agent and an executable application JAR; a test runner can attach the same agent to its test JVM. [JaCoCo agent options](https://www.jacoco.org/jacoco/trunk/doc/agent.html)

```mermaid
flowchart TB
    subgraph JVM[Test JVM process]
        I[JVM supplies Instrumentation to JaCoCo premain]
        T[JaCoCo registers a class transformer]
        C[JVM loads application class bytes]
        B[Transformer inserts coverage probes]
        E[Tests execute instrumented application code]
        P[Executed probes mark boolean entries true]
        I --> T
        T -. Handles eligible class loading .-> B
        C --> B
        B --> E
        E --> P
    end
    P -->|Dump execution data| X[coverage.exec]
    X --> R[JaCoCo report analysis]
    O[Matching original compiled class files] --> R
    S[Source files for readable highlighting] --> R
    R --> H[HTML or XML coverage report]
```

The agent records execution inside the test JVM. Report generation is a separate step that combines execution data with matching original class files. Source files make the result readable; debug line information in the classes enables line mapping. The `.exec` file is binary execution data, not the final HTML report. [JaCoCo coverage counters](https://www.jacoco.org/jacoco/trunk/doc/counters.html)

### Probes and execution recording

JaCoCo analyzes the compiled bytecode's control flow and inserts small recording instructions called **probes** at selected locations, including method exits and certain paths that merge. Additional probes help limit the effect of exceptions between source lines containing method calls. You normally do not choose probe locations yourself. [Probe analysis](https://www.jacoco.org/jacoco/trunk/doc/flow.html)

Each probe marks a boolean entry when execution reaches it, conceptually `probes[probeId] = true`. The flag means **reached at least once during the recording period**, not that a business condition was true or a test passed. Repeated execution leaves it true until reset; probes record neither execution counts nor elapsed time.

The example charges 15 for express delivery and 5 for standard delivery.

<details>
<summary>Show the illustrative Java method</summary>

```java
int deliveryFee(boolean express) {
    if (express) {
        return 15;
    }
    return 5;
}
```

</details>

```mermaid
flowchart TD
    A[Call deliveryFee] --> B{express?}
    B -->|true| C[Mark express-path probe true]
    C --> D[Return 15]
    B -->|false| E[Mark standard-path probe true]
    E --> F[Return 5]
```

This is a teaching model, not the literal generated probe layout. With no reset between calls:

| Call | Result | Express path reached? | Standard path reached? |
|---|---|---|---|
| Before execution | — | No | No |
| `deliveryFee(true)` | 15 | Yes | No |
| `deliveryFee(true)` again | 15 | Yes | No |
| `deliveryFee(false)` | 5 | Yes | Yes |

The flag records whether execution reached a path, not how often or whether an assertion passed. A failing test can therefore increase coverage. [JaCoCo counters](https://www.jacoco.org/jacoco/trunk/doc/counters.html)

### Coverage measurements

JaCoCo combines execution flags with analysis of the original class files to derive multiple measurements:

| Coverage type | What counts as executed |
|---|---|
| Instruction | A bytecode instruction |
| Branch | A decision outcome for `if` or `switch` |
| Line | At least one instruction assigned to the source line |
| Method | At least one instruction in the method |
| Class | At least one method in the class |

A method without branches still contributes to instruction, line, method, and class coverage. Exception handling is not counted as branches in JaCoCo's branch counter. [Coverage definitions](https://www.jacoco.org/jacoco/trunk/doc/counters.html)

<details>
<summary>Expand how probes support line-level coverage</summary>

JaCoCo does not normally insert one probe per source line. Consider a straight-line method:

```java
int total(int price, int quantity) {
    int subtotal = price * quantity;
    int result = subtotal + 5;
    return result;
}
```

For this simple path, think of a probe near the return recording that execution reached the exit. Control-flow analysis can infer execution of preceding instructions and map them to source lines using the compiled class's line-number information.

```mermaid
flowchart BT
    P[Exit probe executed] --> R[Return path reached]
    R --> A[Preceding addition executed]
    A --> M[Preceding multiplication executed]
    M --> L[Map executed instructions to source lines]
```

This inference is a simplified model for uninterrupted, sequential execution. Branches and exceptions require more careful analysis. Debug line information is required for line mapping. A line is red when none of its instructions executed, yellow when some executed, and green when all executed. Even a covered line can contain missed instructions or decision outcomes. [Coverage counters](https://www.jacoco.org/jacoco/trunk/doc/counters.html), [Control-flow analysis](https://www.jacoco.org/jacoco/trunk/doc/flow.html)

Configuring the JaCoCo Maven integration can handle agent attachment for you: prepare the agent arguments, run tests in the instrumented JVM, then generate the report. You do not implement `premain`, a transformer, or probes to use it. Recording and data output happen after initialization; report generation is a separate analysis step. [JaCoCo agent](https://www.jacoco.org/jacoco/trunk/doc/agent.html)

</details>

## Runtime implications

- The agent shares the application's process resources. Inserted recording, buffers, and threads can add CPU or memory overhead.
- A startup agent that cannot initialize can prevent application startup. Multiple agents are permitted, but their transformations and configuration may interact.
- Measurement results depend on coverage and configuration. JaCoCo can only record probes that were inserted and executed; a tracing agent can only expose recorded spans.

A tracing hook inserted into a method can run even on a call from the same object. Compare this with [Spring’s transaction proxy](database-transactions-and-spring-transactional.md#entry-and-resource-participation). A call that stays inside the object can bypass the proxy. To predict which behavior runs, locate the interception point.

## Check your understanding

1. A test starts a separate server JVM. The test runner has a coverage agent and the server returns a successful quote. Why might the report show no execution inside the server?

   <details>
   <summary>Show answer</summary>

   The runner's agent can instrument the client making the request. The server loads and executes the pricing class in a different JVM. Check the launch options and execution data for that process. To cover it, instrument the server too, collect its own recording and use matching server classes for analysis.

   If the test calls the pricing class directly in the runner instead, the process boundary disappears. Check agent filters and class matching before concluding that the method never ran.

   </details>

1. Both `deliveryFee` branches ran, but the test assertion is wrong. Is coverage evidence of correctness?

   <details>
   <summary>Show answer</summary>

   No. Coverage records execution, not assertion quality. Probe flags can become true even when the test later fails, and repeated hits do not record elapsed time or call counts.

   Suppose a test calls both delivery options but mistakenly asserts that express delivery costs 5 instead of 15. Both paths executed, so coverage can be complete even though the assertion fails. A test with no meaningful assertions can also execute those paths; correctness requires checking the intended result.

   </details>

1. Why is `coverage.exec` insufficient to produce a readable line report by itself?

   <details>
   <summary>Show answer</summary>

   Report analysis needs matching original compiled classes; source files provide readable highlighting and compiled debug line information maps instructions to lines. A probe can support inference about several instructions, rather than representing one source line.

   Think of the execution file as recorded marks and the class files as the map that gives those marks meaning. Report analysis combines the two. Source text makes the result readable, but source alone cannot reliably identify the compiled instructions that produced the execution data.

   </details>

## References

- [Java SE 25: Java Agent Specification](https://docs.oracle.com/en/java/javase/25/docs/api/java.instrument/java/lang/instrument/package-summary.html)
- [Java SE 25: Instrumentation API](https://docs.oracle.com/en/java/javase/25/docs/api/java.instrument/java/lang/instrument/Instrumentation.html)
- [OpenTelemetry Java Agent](https://opentelemetry.io/docs/zero-code/java/agent/)
- [JaCoCo Java Agent](https://www.jacoco.org/jacoco/trunk/doc/agent.html)
- [JaCoCo: Control Flow and Probes](https://www.jacoco.org/jacoco/trunk/doc/flow.html)
- [JaCoCo: Coverage Counters](https://www.jacoco.org/jacoco/trunk/doc/counters.html)

*Commands and Java snippets are illustrative and were not executed during this note update.*
