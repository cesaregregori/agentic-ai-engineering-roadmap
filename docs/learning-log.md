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
