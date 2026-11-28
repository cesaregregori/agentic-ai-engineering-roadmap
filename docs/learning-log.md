# Agentic AI Engineering — Learning Log

This is an **append-only** history of meaningful learning checkpoints. The current live state is in `LEARNING_STATE.md`. Record facts only after discussing or verifying them. Avoid claiming material was implemented merely because it was explained.

## 2026-11-28 — Handover and checkpoint protocol
- **Area:** Architecture Workshop 1.2, `async-llm-gateway`.
- **Confirmed:** Client chooses context-management policy through the API (FR-CM-01). Architecture-first mentoring, TypeScript primary; routine coding delegated to Codex after approval.
- **Proposed:** Stable public policy IDs; resolver + selection strategy + validator; draft ADR-001.
- **Open:** FR-CM-02 — model capability boundaries and fallback context revalidation.
- **Evidence:** Conversation decisions captured; code/worktree/testing not independently verified.
- **Next:** Learner chooses and justifies FR-CM-02 option A/B/C/D; mentor challenges and records outcome.

## 2026-11-28 — Workshop 1.2 resumed
- **Area:** `async-llm-gateway`, Module 01, Lesson 1.2, FR-CM-02.
- **Covered:** Ownership of model-specific limits and fallback context preparation. Discussed acceptance criteria for budget, mandatory messages, tool-call/result integrity, and measurement of fallback preparation latency.
- **Decisions:** FR-CM-01 remains confirmed in principle. [ADR-001](adr/ADR-001-client-selected-context-policy.md) remains proposed. FR-CM-02 is open pending learner choice and rationale.
- **Evidence:** Local conversation and context-budget sources, experiment scripts, and a context-budget test file were found. Tests were not run and behavior remains unverified.
- **Next:** Learner chooses and defends the FR-CM-02 ownership boundary before the adversarial review.

## 2026-11-28 — FR-CM-02 capability contract choice
- **Area:** `async-llm-gateway`, Module 01, Workshop 1.2.
- **Confirmed:** The learner chose B to normalize different provider capability schemas into a shared contract.
- **Proposed:** Fall back after a primary failure and let each adapter trim context for its target model. [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md) records the proposal.
- **Open:** Semantic trimming ownership, fallback eligibility, and capability sourcing when provider metadata lacks budget fields. Reviewed estimation error and preservation of tool-call/result pairs. Behavior remains unverified.
- **Next:** Decide who owns semantic trimming after the fallback adapter reports a budget overrun.

## 2026-11-28 — FR-CM-02 adapter trimming choice
- **Confirmed:** The learner assigned overrun trimming to the Provider Adapter because it knows the serialized payload.
- **Open:** Whether adapter code defines removal order or consumes policy-authorized units. Adding `summary` alongside `recent` is the next design test. [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md) remains proposed.
- **Evidence:** Design discussion only. Implementation and tests remain unverified.

## 2026-11-28 — FR-CM-02 per-attempt flow proposal
- **Proposed:** The adapter receives the payload and policy, applies the policy, validates the model-specific budget, and reports failure to the Context Manager for iterative fallback.
- **Open:** Fallback loop ownership and termination, including cyclic configuration. [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md) remains proposed. Behavior is unverified.

## 2026-11-28 — Context Manager responsibility review
- **Tentative:** The learner identifies the Model Router as a candidate for the fallback loop because it knows the next model. The decision remains open pending clarification of the Context Manager boundary.
- **Next:** Decide who invokes the semantic policy for each attempt and what guarantees accompany the selected context. Design discussion only. Behavior remains unverified.

## 2026-11-28 — FR-CM-02 context and fallback boundaries
- **Confirmed:** Context Manager prepares the candidate. Provider Adapter translates it and reports failures to the Model Router. The Router knows the fallback targets, iterates attempts, and stops on cycles or at the attempt limit.
- **Open:** Same-model rebuild versus immediate fallback after a pre-dispatch overrun. [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md) remains proposed pending operational details. Behavior is unverified.

## 2026-11-28 — FR-CM-02 same-model rebuild
- **Confirmed:** Rebuild the context once on the same model when the adapter reports a pre-dispatch budget overrun. This can preserve the selected model if optional context can be removed.
- **Open:** Local estimation with headroom versus provider-side counting or a hybrid. [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md) remains proposed. Provider documentation was reviewed; runtime behavior is unverified.

## 2026-11-28 — Token counting portability review
- **Covered:** Compared structured preflight endpoints with remote text tokenizers and offline estimation. Local estimates can drift with tokenizer or provider framing changes. Reviewed official documentation for OpenAI, Anthropic, Gemini, Mistral, Bedrock, Cohere, xAI, and DeepSeek.
- **Open:** Whether remote structured preflight is a requirement for v1 or an optional capability. No provider calls or tests were run.

## 2026-11-28 — Local estimation and calibration follow-up
- **Confirmed:** Admit models with local-only estimates. Use a shared counting library and declare the counting method in model capabilities to avoid a remote count on the normal path.
- **Proposed follow-up:** Compare with provider preflight counts where supported and update the estimator on observed drift. [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md) remains proposed.
- **Next:** Decide how the Router handles provider context-limit rejections missed by local estimation. Implementation and tests remain unverified.

## 2026-11-28 — Provider context-limit rejection
- **Confirmed:** If local estimation passes and the provider explicitly rejects the request for its context limit, the Router advances directly to the next eligible fallback. The single same-model rebuild remains the rule for a locally detected pre-dispatch overrun.
- **Next:** Decide whether a transient provider failure before any output permits a same-model retry. [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md) remains proposed. Behavior remains unverified.

## 2026-11-28 — Retry on provider 503
- **Confirmed:** Retry the same model once on `503` before any output. If the same failure recurs, move to the next eligible fallback.
- **Next:** Define how retries and fallback calls count toward the global attempt limit. [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md) remains proposed. Behavior remains unverified.

## 2026-11-28 — Distinct routing and retry limits
- **Confirmed:** Count distinct model targets toward the routing limit. A same-model retry consumes its own allowance and leaves the next fallback slot available.
- **Next:** Define behavior after partial output is delivered. [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md) remains proposed. Behavior remains unverified.

## 2026-11-28 — Fallback after partial output
- **Confirmed:** Start an eligible fallback after a provider stream fails following partial output. Signal that the response restarts before sending replacement output so the client can discard the partial response.
- **Next:** Define restart event semantics for successive fallbacks. [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md) remains proposed. Behavior remains unverified.

## 2026-11-28 — Stream reset event
- **Confirmed:** Use a simple client-visible reset event before replacement fragments on each restart. The gateway keeps abandoned fragments from crossing the reset boundary.
- **Next:** Define terminal stream behavior when fallback is exhausted. [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md) remains proposed. Behavior remains unverified.

## 2026-11-28 — Terminal stream error
- **Confirmed:** When no eligible fallback remains after a stream interruption, the gateway emits a terminal error and closes the stream. The client discards any partial response and displays the error.
- **Next:** Ratify the confirmed scope in [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md). Implementation and tests remain unverified.

## 2026-11-28 — ADR-002 ratified
- **Accepted:** [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md) records the agreed FR-CM-02 scope, including model capabilities, context preparation, local token estimation, retry and fallback limits, and stream reset and terminal error semantics.
- **Open:** Additional failure classes, sourcing missing capabilities, and stream wire format. ADR-001 remains proposed.
- **Next:** Define fallback eligibility for additional failure classes. Implementation has not been authorized and behavior remains unverified.

## 2026-11-28 — Fallback eligibility workshop resumed
- **Covered:** Compared HTTP-status rules, provider-specific classification in the Router, and adapter-normalized rejection categories. Used two hypothetical `400` responses with different failure scopes.
- **Open:** Decide which normalized rejection information the Router should use for fallback. [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md) stays accepted for its agreed scope. No implementation or runtime verification was performed.

## 2026-11-28 — Provider error normalization
- **Confirmed:** Option C. The adapter maps provider errors to shared categories as part of response translation. The learner chose this to simplify Router handling of known outcomes. Recorded in [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md).
- **Next:** Decide how the Router handles an unclassified `400` before output. No implementation or runtime verification was performed.

## 2026-11-28 — Unclassified provider rejection
- **Confirmed:** Terminate on an unclassified provider `400` before output. The discussed trade-off was avoiding an additional call when the failure scope is unknown.
- **Next:** Decide whether confirmed unsupported capabilities permit fallback to a compatible target. [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md) records the termination rule. Runtime behavior remains unverified.

## 2026-11-28 — Fallback for unsupported capabilities
- **Confirmed:** A classified unsupported capability permits fallback to an eligible target that declares support for the original requirements. [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md) records the rule.
- **Next:** Decide whether to skip a target with a known capability mismatch before dispatch. Runtime behavior remains unverified.

## 2026-11-28 — Known capability mismatch
- **Confirmed:** Skip targets with a declared capability mismatch before calling the provider. [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md) records the routing rule.
- **Next:** Decide how to route when the capability is required but its support is undocumented in the model contract. Runtime behavior remains unverified.

## 2026-11-28 — Missing required capability data
- **Confirmed:** Request confirmation of an unknown required capability before dispatch. This allows incomplete metadata to be resolved while preserving the request requirement. [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md) records the rule.
- **Next:** Decide whether lookup blocks the current request or updates capabilities for future requests. Runtime behavior remains unverified.

## 2026-11-28 — Missing primary capability blocks dispatch
- **Confirmed correction:** Missing mandatory capability data for the primary terminates the request before contacting the provider. The learner considers the request incomplete and reserves fallback for provider failures. This replaces the in-request lookup rule for this case.
- **Open:** Reconcile the earlier known-mismatch skip rule with the provider-failure boundary. [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md) records the correction. Runtime behavior remains unverified.

## 2026-11-28 — Known primary incompatibility blocks dispatch
- **Confirmed:** Apply the same pre-dispatch rejection to missing required capability metadata and known incompatibility on the primary. This replaces the earlier known-primary skip rule and reserves fallback for eligible provider failures.
- **Next:** Confirm the outcome when a local budget overrun persists after rebuilding once. [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md) is updated. Runtime behavior remains unverified.

## 2026-11-28 — Persistent local primary budget overrun
- **Confirmed:** If the rebuilt primary candidate still exceeds its local budget, return an error before dispatch. This preserves the boundary that fallback starts only after an eligible provider failure. Recorded in [ADR-002](adr/ADR-002-model-capabilities-and-fallback-context.md).
- **Next:** Review the unknown-policy behavior proposed in [ADR-001](adr/ADR-001-client-selected-context-policy.md). Runtime behavior remains unverified.

## 2026-11-28 — Explicit unsupported context policy
- **Confirmed:** Reject an explicit unsupported context policy before dispatch, preserving the client's expressed choice. [ADR-001](adr/ADR-001-client-selected-context-policy.md) remains proposed for its wider scope.
- **Next:** Decide the behavior when the policy is omitted. Runtime behavior remains unverified.

## 2026-11-28 — Context policy default and request scope
- **Confirmed:** Use a documented default when a request omits its policy. The learner considered a conversation resumed without repeating its previous explicit choice and chose to apply the default to the new request. Retries and fallbacks reuse the effective policy of the same request.
- **Next:** Review the proposed initial `recent` default and the remaining [ADR-001](adr/ADR-001-client-selected-context-policy.md) contract for ratification. Runtime behavior remains unverified.

## 2026-11-28 — Initial default confirmed and historical policy question
- **Confirmed:** `recent` is the initial default for requests that omit a context policy.
- **Open:** The learner asked how to recover the initial policy when resuming a conversation. Discussed effective policy metadata per request as a possible source. [ADR-001](adr/ADR-001-client-selected-context-policy.md) remains proposed. Runtime behavior remains unverified.

## 2026-11-28 — Effective policy response metadata
- **Confirmed:** Return the effective policy in response metadata and let the client retain it with the turn for historical lookup, including when the default was applied.
- **Next:** Review the remaining policy contract in [ADR-001](adr/ADR-001-client-selected-context-policy.md). Runtime behavior remains unverified.

## 2026-11-28 — Stable public policy identifier
- **Confirmed:** `recent` is the public identifier for the policy that prioritizes recent turns. Clients can keep using it across implementation changes that preserve its meaning.
- **Next:** Review independent validation of the context candidate in [ADR-001](adr/ADR-001-client-selected-context-policy.md). Runtime behavior remains unverified.

## 2026-11-28 — Common context validation
- **Confirmed:** The learner placed common validation in the Context Manager so every policy is checked for required instructions and current request, message order and roles, and tool call/result integrity before provider translation.
- **Next:** Ratify the agreed scope of [ADR-001](adr/ADR-001-client-selected-context-policy.md). Runtime behavior remains unverified.

## 2026-11-28 — ADR-001 ratified
- **Accepted:** The learner ratified [ADR-001](adr/ADR-001-client-selected-context-policy.md) for client-selected policy, the stable `recent` identifier and per-request default, effective-policy metadata, and common candidate validation.
- **Open:** Internal policy resolution structure and metadata wire format.
- **Next:** Review the scope of a first implementation increment. Implementation is not authorized and runtime behavior remains unverified.

## 2026-11-28 — First implementation increment proposed
- **Proposed:** Exercise the ADR boundaries through one local TypeScript request flow with scripted adapters. Cover policy resolution, common validation, and bounded fallback on a normalized provider context-limit error. Defer live provider integration and streaming.
- **Evidence:** Inspected the existing `buildContext` source. It selects in input order and can append mandatory messages that were already selected. Tests were not run.
- **Next:** Obtain explicit implementation approval for this scope before writing a bounded specification or modifying code.

## 2026-11-28 — First local gateway increment verified
- **Authorized and implemented:** Added the [bounded spec](specs/001-local-gateway.md) and a TypeScript request path covering `recent`, candidate validation, local budgets, normalized errors, and bounded retry and fallback with scripted adapters.
- **Evidence:** Ten tests passed and strict type checking passed for `src`. Full-project type checking reports existing errors in `experiments/02-inference.ts`. Live provider behavior and streaming were not exercised.
- **Next:** Review the local implementation against ADR-001 and ADR-002 and agree on the next increment.

## 2026-11-28 — Lesson 1.3 and course completion metric
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Sprint 1 is in progress. Module 01 teaching coverage is 2/8 lessons with Lesson 1.3 in progress. The learner requested the percentage at each checkpoint.
- **Covered:** Started the sampling contract exercise. Compared semantic profiles, explicit temperature, and model defaults under heterogeneous capabilities. No new design was accepted or implemented.
- **Evidence:** The previous scripted gateway increment is in commit `78db2c5`. No tests were run in this session.
- **Next:** Choose the sampling contract and define its behavior across model switches.

## 2026-11-28 — Explicit temperature selected
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 2/8 lessons, with Lesson 1.3 in progress.
- **Confirmed:** Option B exposes an explicit temperature parameter. The learner has not yet stated a rationale. [ADR-003](adr/ADR-003-explicit-sampling-control.md) is proposed.
- **Next:** Decide whether fallback must honor explicit temperature or can use model defaults with client opt-in. No code or tests changed.

## 2026-11-28 — Semantic sampling profile selected
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 2/8 lessons, with Lesson 1.3 in progress.
- **Confirmed:** Option A replaces B. The learner chose to expose sampling intent and map it internally, following the context policy contract. If an otherwise eligible fallback lacks equivalent controls, it may use its defaults. [ADR-003](adr/ADR-003-explicit-sampling-control.md) remains proposed.
- **Next:** Decide whether response metadata discloses profile degradation on fallback. No implementation or runtime verification was performed.

## 2026-11-28 — Effective sampling metadata
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 2/8 lessons, with Lesson 1.3 in progress.
- **Confirmed:** Report the effective sampling outcome in response metadata, following the context policy precedent. Report model defaults when the responding fallback could not apply the profile.
- **Next:** Ratify the agreed scope of [ADR-003](adr/ADR-003-explicit-sampling-control.md). No implementation or runtime verification was performed.

## 2026-11-28 — ADR-003 ratified
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 3/8 lessons.
- **Accepted:** The learner ratified [ADR-003](adr/ADR-003-explicit-sampling-control.md) for semantic sampling profiles, best-effort fallback, and effective sampling metadata. Naming, mappings, and wire format remain open. No implementation or tests were run.
- **Next:** Start Lesson 1.4 on token economics and request budgets across attempts.

## 2026-11-28 — Token economics workshop started
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 3/8 lessons, with Lesson 1.4 in progress.
- **Covered:** Distinguished per-model context limits from spending across attempts. Compared per-attempt ceilings, shared request budgets, and reporting-only accounting. Considered unknown usage after a timeout.
- **Next:** Choose the spending budget scope. No decision, implementation, or runtime verification yet.

## 2026-11-28 — Strict and per-attempt spending modes
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 3/8 lessons, with Lesson 1.4 in progress.
- **Confirmed:** Strict mode shares one request spending ceiling. Per-attempt mode checks the ceiling independently for each dispatch. The learner drew an analogy with strict mode in programming languages. [ADR-004](adr/ADR-004-request-spending-budgets.md) is proposed.
- **Next:** Decide how strict mode accounts for dispatched attempts with unknown usage. No implementation or runtime verification was performed.

## 2026-11-28 — Strict reservation on unknown usage
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 3/8 lessons, with Lesson 1.4 in progress.
- **Confirmed:** Retain the dispatched attempt's reservation while usage is unknown. A 6-cent reservation against a 10-cent ceiling blocks a 5-cent fallback. [ADR-004](adr/ADR-004-request-spending-budgets.md) remains proposed.
- **Next:** Decide whether strict mode requires a defensible cost bound before dispatch. No implementation or runtime verification was performed.

## 2026-11-28 — Strict admission with estimated cost
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 3/8 lessons, with Lesson 1.4 in progress.
- **Confirmed:** Admit a dispatch in strict mode if the available estimate fits, even when a defensible upper bound is unavailable. Actual charges may exceed the admission ceiling. [ADR-004](adr/ADR-004-request-spending-budgets.md) remains proposed.
- **Next:** Decide how known actual cost replaces the estimate for subsequent admission decisions. No implementation or runtime verification was performed.

## 2026-11-28 — Actual cost replaces the reservation
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 3/8 lessons, with Lesson 1.4 in progress.
- **Confirmed:** Use actual cost in place of the reservation once available so subsequent admission uses known spend. A primary that costs 8 cents leaves 2 cents of a 10-cent request ceiling.
- **Next:** Ratify the accounting scope of [ADR-004](adr/ADR-004-request-spending-budgets.md). No implementation or runtime verification was performed.

## 2026-11-28 — ADR-004 ratified
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 4/8 lessons.
- **Accepted:** The learner ratified [ADR-004](adr/ADR-004-request-spending-budgets.md) for shared strict admission, independent per-attempt checks, and replacing reservations with actual costs when available. Default budget mode, estimator inputs, and public naming remain open.
- **Next:** Start Lesson 1.5 on provider APIs and the common gateway contract. No implementation or runtime verification was performed.

## 2026-11-28 — Provider APIs workshop started
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 4/8 lessons, with Lesson 1.5 in progress.
- **Covered:** Compared gateway-defined capabilities with a provider-specific extension using a hypothetical native citations feature. Discussed validation and fallback consequences. No new decision, code, or runtime verification.
- **Next:** Choose whether the public request contract exposes provider-specific options directly.

## 2026-11-28 — Common capability contract selected
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 4/8 lessons, with Lesson 1.5 in progress.
- **Confirmed:** Option A exposes gateway-defined capabilities. The learner has not yet stated a rationale. [ADR-005](adr/ADR-005-common-provider-capabilities.md) is proposed.
- **Next:** Decide whether required citations can be supplied through gateway-side validation or require native provider support. No implementation or runtime verification was performed.

## 2026-11-28 — Reconstructed citations on fallback
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 4/8 lessons, with Lesson 1.5 in progress.
- **Confirmed:** An eligible fallback can provide reconstructed, gateway-verified citations. The learner accepts a different mechanism because fallback is a second choice after provider failure.
- **Next:** Define the verification threshold in [ADR-005](adr/ADR-005-common-provider-capabilities.md). No implementation or runtime verification was performed.

## 2026-11-28 — Citation verification status
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 4/8 lessons, with Lesson 1.5 in progress.
- **Confirmed:** Use the verified label only after checking the reference and claim support. Return an available passage with an explicit inconclusive status when verification cannot establish support.
- **Next:** Decide whether an inconclusive citation satisfies a request with required citations. [ADR-005](adr/ADR-005-common-provider-capabilities.md) remains proposed. No implementation or tests were run.

## 2026-11-28 — Strict and normal citation outcomes
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 4/8 lessons, with Lesson 1.5 in progress.
- **Confirmed:** An inconclusive result invalidates the response in strict citation mode. In normal mode the response remains valid with a warning. Both return the available passage. Citation validation is independent of spending mode.
- **Next:** Decide how to handle explicitly contradictory passages in [ADR-005](adr/ADR-005-common-provider-capabilities.md). No implementation or tests were run.

## 2026-11-28 — Contradictory citations invalidate the response
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 4/8 lessons, with Lesson 1.5 in progress.
- **Confirmed:** A cited passage that contradicts its associated claim invalidates the response in both strict and normal citation modes.
- **Next:** Ratify the agreed scope of [ADR-005](adr/ADR-005-common-provider-capabilities.md). Runtime behavior is unverified.

## 2026-11-28 — ADR-005 ratified
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 5/8 lessons.
- **Accepted:** [ADR-005](adr/ADR-005-common-provider-capabilities.md) covers the common capability contract, reconstructed citations on eligible fallback, and strict and normal validation outcomes. Compatibility evidence and wire format remain open.
- **Next:** Start Lesson 1.6 on the streaming event contract. No implementation or tests were run.

## 2026-11-28 — Streaming workshop started
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 5/8 lessons, with Lesson 1.6 in progress.
- **Covered:** Compared one ordered stream of typed events with separate text and control channels. Used the accepted restart and terminal error semantics in ADR-002 to define observable acceptance goals.
- **Next:** Choose the client-visible stream contract. No new decision, implementation, or tests.

## 2026-11-28 — One ordered stream selected
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 5/8 lessons, with Lesson 1.6 in progress.
- **Confirmed:** The learner chose a single ordered stream of typed events. [ADR-006](adr/ADR-006-typed-stream-events.md) records the choice and the shared ordering of text and control events.
- **Next:** Decide how a client handles transport closure without a terminal event. No implementation or tests were run.

## 2026-11-28 — Explicit stream completion
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 5/8 lessons, with Lesson 1.6 in progress.
- **Confirmed:** Only an explicit completion event signals success. Closure before any terminal event means interruption. Recorded in [ADR-006](adr/ADR-006-typed-stream-events.md).
- **Next:** Decide when to expose text for strict citation requests. No implementation or tests were run.

## 2026-11-28 — Strict citation stream buffering
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 5/8 lessons, with Lesson 1.6 in progress.
- **Confirmed:** Buffer strict citation answers until verification succeeds. Discard the answer and send a terminal error when verification fails or is interrupted. Preserve applicable source passage diagnostics under ADR-005.
- **Next:** Ratify the agreed scope of [ADR-006](adr/ADR-006-typed-stream-events.md). No implementation or tests were run.

## 2026-11-28 — ADR-006 ratified
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 6/8 lessons.
- **Accepted:** The learner ratified [ADR-006](adr/ADR-006-typed-stream-events.md) for a single ordered stream, explicit completion, and buffering until strict citation verification succeeds. Event names, wire encoding, and buffer limits remain open.
- **Next:** Start Lesson 1.7 on failure modes, beginning with provider timeout and client cancellation. No implementation or tests were run.

## 2026-11-28 — Failure modes workshop started
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 6/8 lessons, with Lesson 1.7 in progress.
- **Covered:** Distinguished attempt timeout, overall deadline expiry, and client cancellation. Compared retry, immediate fallback, and terminal failure for a timed-out primary before output. Considered unknown provider usage under ADR-004.
- **Next:** Choose the Router action for the primary attempt timeout. No new decision, implementation, or tests.

## 2026-11-28 — One retry on pre-output timeout
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 6/8 lessons, with Lesson 1.7 in progress.
- **Confirmed:** Retry once on a pre-output attempt timeout, subject to request budgets, then try an eligible fallback after a repeated timeout. [ADR-007](adr/ADR-007-timeouts-and-cancellation.md) is proposed.
- **Next:** Handle cancellation while a retry is pending. No implementation or tests were run.

## 2026-11-28 — Request-wide client cancellation
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 6/8 lessons, with Lesson 1.7 in progress.
- **Confirmed:** Client cancellation stops the request, blocks pending retries and fallbacks, and stops local processing. Remote usage can remain unknown after dispatch.
- **Next:** Decide whether timeout and pre-output 503 share a retry allowance in [ADR-007](adr/ADR-007-timeouts-and-cancellation.md). No implementation or tests were run.

## 2026-11-28 — Shared same-model retry allowance
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 6/8 lessons, with Lesson 1.7 in progress.
- **Confirmed:** Timeout and 503 share one retry on the same model. If that retry also fails with an eligible error, proceed to fallback instead of retrying the same model again.
- **Next:** Clarify whether there may be successive fallbacks within ADR-002's routing limit. [ADR-007](adr/ADR-007-timeouts-and-cancellation.md) remains proposed. No implementation or tests were run.

## 2026-11-28 — Bounded fallback chain reaffirmed
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 6/8 lessons, with Lesson 1.7 in progress.
- **Confirmed:** Successive eligible fallbacks remain allowed under ADR-002's routing limits. The one-retry rule applies within each model target.
- **Next:** Define overall request deadline expiry behavior in [ADR-007](adr/ADR-007-timeouts-and-cancellation.md). No implementation or tests were run.

## 2026-11-28 — Overall deadline blocks new dispatches
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 6/8 lessons, with Lesson 1.7 in progress.
- **Confirmed:** At the overall deadline, block new calls and allow an already dispatched attempt to finish. Return its successful result or a terminal timeout. Client cancellation still stops local work.
- **Next:** Define the active attempt timeout after the dispatch cutoff in [ADR-007](adr/ADR-007-timeouts-and-cancellation.md). No implementation or tests were run.

## 2026-11-28 — Attempt timeout survives the dispatch cutoff
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 6/8 lessons, with Lesson 1.7 in progress.
- **Confirmed:** An active attempt keeps its original timeout after the global cutoff, including during streaming. Timeout after the cutoff is terminal and any partial response is discarded.
- **Next:** Ratify [ADR-007](adr/ADR-007-timeouts-and-cancellation.md). No implementation or tests were run.

## 2026-11-28 — ADR-007 ratified
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 7/8 lessons.
- **Accepted:** The learner ratified [ADR-007](adr/ADR-007-timeouts-and-cancellation.md) for a shared same-model retry allowance, the bounded fallback chain, request-wide cancellation, and the global dispatch cutoff with the original attempt timeout. Timeout values and configuration remain open.
- **Next:** Start Lesson 1.8 on model routing. No implementation or tests were run.

## 2026-11-28 — Model routing workshop started
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 7/8 lessons, with Lesson 1.8 in progress.
- **Covered:** Compared configured priority, runtime ranking, and runtime ranking limited to fallbacks. The example delegates model selection to the gateway and preserves ADR-002 for an explicitly selected primary.
- **Next:** Choose the ordering policy for automatic model selection. No new decision, implementation, or tests.

## 2026-11-28 — Configured routing order selected
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 7/8 lessons, with Lesson 1.8 in progress.
- **Confirmed:** Use configured priority order for automatic routing in the first version. The learner has not yet stated a rationale. [ADR-008](adr/ADR-008-configured-model-routing.md) is proposed.
- **Next:** Decide whether a configuration update can change fallback order for a request already in flight. No implementation or tests were run.

## 2026-11-28 — Route order fixed per request
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 7/8 lessons, with Lesson 1.8 in progress.
- **Confirmed:** Keep the configured order resolved at request start through retries and fallbacks. Apply new ordering to subsequent requests. This makes the in-flight route reproducible while eligibility remains subject to current request budgets.
- **Next:** Ratify [ADR-008](adr/ADR-008-configured-model-routing.md). No implementation or tests were run.

## 2026-11-28 — ADR-008 ratified and Module 01 teaching covered
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 8/8 lessons.
- **Accepted:** [ADR-008](adr/ADR-008-configured-model-routing.md) covers configured priority fixed for the lifetime of each request. Configuration format and reload mechanism remain open. No implementation or tests were run for this decision.
- **Next:** Compare the verified local gateway with the first sprint outcome and agree on the next implementation increment.

## 2026-11-28 — Sprint 1 validation and provider increment proposed
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 8/8 lessons.
- **Evidence:** The local gateway already exposes an async TypeScript entry point and has a scripted provider contract. The OpenAI SDK is already listed as a dependency. Zod validation and a live gateway completion remain unverified.
- **Proposed:** Validate external input with Zod, add one OpenAI adapter, and verify zero dispatches on invalid input plus one successful live smoke request after separate authorization. Use the TypeScript entry point for this increment. No code changes or tests were run.
- **Next:** Obtain implementation approval before writing the bounded spec.

## 2026-11-28 — Validated OpenAI increment implemented locally
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 8/8 lessons.
- **Authorized and implemented:** Added [Zod validation and one OpenAI Responses adapter](specs/002-validated-openai-gateway.md) through the existing TypeScript path. The text-only boundary keeps developer instructions in trusted configuration.
- **Evidence:** `npm test` passed 14 tests. Strict type checking passed for `src` and the new smoke script. The simulated SDK transport verified the request, error normalization, zero calls on invalid inputs, and one Router retry on 503. No live calls were made.
- **Next:** Configure the locally missing environment variables and obtain separate live smoke authorization. Verify the remaining Sprint 1 completion criteria.

## 2026-11-28 — Live smoke diagnosis
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 8/8 lessons.
- **Evidence:** The learner reported a live smoke outcome of `provider_error` after 7,646 ms. Added diagnostic status and codes to the smoke script without exposing provider error text or request content. Fifteen local tests and scoped strict type checking passed.
- **Next:** Determine the live failure cause from the diagnostic fields on the next smoke invocation. Successful live completion remains unverified.

## 2026-11-28 — OpenAI smoke blocked by prepaid balance
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 8/8 lessons.
- **Evidence:** The learner reported HTTP 429 with `credit_balance_exhausted`. [OpenAI guidance](https://help.openai.com/en/articles/5955604-troubleshooting-api-rate-limits-and-429-errors) identifies exhausted prepaid credits. The API returned a diagnostic rejection. Successful live completion remains unverified.
- **Next:** Retry the smoke check when the configured API organization has available credits. No additional provider calls or tests were run.

## 2026-11-28 — First successful live OpenAI completion
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 8/8 lessons.
- **Evidence:** The learner ran the live smoke check and reported `ok: true`, output `OK`, effective policy `recent`, and 2,351 ms elapsed. This verifies the live text completion path for that invocation. No additional calls or tests were run in this turn.
- **Next:** Review the remaining Sprint 1 completion criteria. No tracked GitHub Actions workflow was found and CI is unverified.

## 2026-11-28 — Gateway CI workflow implemented
- **Progress:** 0% (0/24 completed roadmap sprint outcomes). Module 01 teaching coverage is 8/8 lessons.
- **Implemented:** The learner approved a [GitHub Actions workflow](../.github/workflows/gateway-ci.yml) for installation, tests, and type checking on push and pull request. Type checking covers gateway sources, tests, and the current smoke script.
- **Evidence:** Offline clean install, 15 tests, and scoped type checking passed locally on Node 20. The workflow targets Node 24. The hosted run is unverified pending publication.
- **Next:** Publish after explicit commit/push authorization and check the hosted CI result.
