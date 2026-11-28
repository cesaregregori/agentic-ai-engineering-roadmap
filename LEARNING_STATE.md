# Learning State — Current Checkpoint

**Updated:** 2026-11-28  
**Status:** IN PROGRESS — first local increment implemented and verified with scripted adapters

**Active project:** `async-llm-gateway`  
**Curriculum:** Module 01, Lesson 1.8 — Model Routing

**Current workshop:** Selecting Models for Automatic Routing

## Course completion metric
- Report course completion at every checkpoint as completed roadmap sprint outcomes divided by the 24 planned sprint outcomes in [the roadmap](agentic-ai-roadmap.md). Each sprint has equal weight. Count an outcome once its deliverables meet the roadmap's definition of done. Report partial work separately.
- **Course completion: 0% (0/24 sprint outcomes complete).** The learner reported a successful live OpenAI completion in 2,351 ms, and the gateway and Zod validation pass local tests. Sprint 1 closure still requires CI evidence under the roadmap definition of done.
- **Learning coverage:** Module 01 lessons 1.1–1.8 covered (8/8). The next step is reviewing the first sprint deliverable. Coverage is a teaching indicator separate from roadmap completion.

## Current stop point — Lesson 1.8
**Accepted:** The learner ratified [ADR-008](docs/adr/ADR-008-configured-model-routing.md). For the first version, use configured priority order for automatic model selection. Each request retains the order resolved at its start, including across fallbacks. Configuration updates apply to subsequent requests. Eligibility checks still apply, and ADR-002's pre-dispatch rejection rules remain in effect for an explicitly selected primary. Per-request ordering makes the route easier to reproduce. Configuration format and reload mechanism remain open. No implementation or tests for this decision.

## Prior workshop — Lesson 1.7
**Confirmed:** Pre-output attempt timeout and `503` share one same-model retry allowance. Eligible failures may advance through ADR-002's bounded fallback chain if budgets permit. Unknown usage retains its reservation under ADR-004. Client cancellation terminates the request and stops local in-flight work. The overall request deadline blocks new dispatches but lets an already dispatched attempt finish. Return its successful result, or a terminal timeout if it does not succeed. The active attempt keeps its original timeout, including after partial output. The learner ratified this scope in [ADR-007](docs/adr/ADR-007-timeouts-and-cancellation.md). No implementation or tests.

## Prior workshop — Lesson 1.6
**Accepted:** The learner ratified [ADR-006](docs/adr/ADR-006-typed-stream-events.md). Use one ordered typed stream. Only explicit completion indicates success. Closure before a terminal event means interruption. In strict citation mode, buffer generated text until verification succeeds. If verification is interrupted or fails, discard the candidate and emit a terminal error. Preserve an available inconclusive source passage as diagnostic evidence under ADR-005. Event names, wire encoding, and buffer limits remain open. Streaming remains unverified.

## Prior workshop — Lesson 1.5
**Accepted:** The learner ratified [ADR-005](docs/adr/ADR-005-common-provider-capabilities.md) for the common capability contract and citation validation outcomes. A fallback can provide reconstructed citations. Label a citation verified only when the source reference and its support for the associated claim have been checked. An inconclusive result invalidates the response in strict citation mode and permits a valid response with a warning in normal mode. Both return the available passage. A passage that contradicts the associated claim invalidates the response in both modes. Compatibility evidence and wire format remain open. Behavior remains unverified.

## Prior workshop — Lesson 1.4
**Accepted:** The learner chose two explicit spending modes, drawing on the idea of strict mode in programming languages. Strict mode shares one ceiling for admission across the request. Per-attempt mode checks each dispatch independently. Strict mode retains a dispatched attempt's cost reservation while its usage is unknown and replaces it with actual cost once available, so subsequent decisions reflect known spend. If only an estimate is available, strict mode may dispatch when that estimate fits. Actual charges may exceed the ceiling. The learner ratified this scope in [ADR-004](docs/adr/ADR-004-request-spending-budgets.md). Behavior remains unverified.

## Prior workshop — Lesson 1.3
**Accepted:** Option A replaces the earlier choice of B. The learner initially chose explicit temperature because it is familiar, then preferred the same semantic API approach used by context policies: the client requests reduced variation, and the gateway chooses model-specific controls. The profile is best effort on fallback, so lack of an equivalent control does not make an otherwise eligible fallback incompatible. Response metadata reports what the responding model actually used, including its defaults if the profile could not be applied. The learner ratified this scope in [ADR-003](docs/adr/ADR-003-explicit-sampling-control.md).

## Last confirmed progress
- The learner chose TypeScript/Node.js as primary stack; Python is optional when there is a justified need.
- The learner rejected routine manual coding assignments in favor of architecture/design mentoring, critical reviews, AI-assisted implementation and independent verification.
- First three planned projects are confirmed: `async-llm-gateway`, `github-issue-agent`, `persistent-knowledge-agent`. The final one or two projects are **not selected**.
- Lesson 1.1 and the original lesson 1.2 were **explained**; this does not establish completed exercises, successful API calls or repository code.
- **FR-CM-01 confirmed principle:** the **client selects the context-management policy via the API**. Client expresses intent; gateway retains authorization, context-limit and invariant enforcement.
- **FR-CM-01 confirmed behavior:** Reject an explicitly requested unsupported policy before dispatch. If omitted, use `recent` as the documented initial per-request default, even if an earlier request in the conversation selected a different policy. Preserve the effective policy across retries and fallbacks of the same request. Expose the effective policy in response metadata and let the client retain it with the corresponding turn for historical lookup.
- **FR-CM-01 confirmed identifier:** `recent` is the stable public identifier for the policy that prioritizes recent turns. Its implementation may change while preserving that meaning.
- **FR-CM-01 confirmed validation boundary:** The Context Manager applies common validation after policy selection and before provider translation. It checks required instructions and current request, message order and roles, and tool call/result integrity. The adapter checks the estimated token budget on the provider-formatted payload. The internal form of policy resolution remains open.

## Prior workshop — FR-CM-02 decisions
A primary model and fallback model have different context windows, tokenizers and token-accounting rules. A context constructed for the primary might not fit the fallback. How should the system assign responsibility between **Model Router**, **Context Manager** and **Provider Adapter**?

Offer these options and invite a reasoned choice:
- **A:** Context Manager directly knows each model/provider's constraints.
- **B:** A separate Model Capabilities Contract supplies constraints to Context Manager.
- **C:** Provider Adapter can modify/truncate a generic context.
- **D:** The learner proposes another architecture.

**Confirmed learner choice: B.** Normalize provider-specific capabilities into a shared contract so context preparation can use model-specific constraints without depending on provider response schemas. The learner ratified the agreed scope in [ADR-002](docs/adr/ADR-002-model-capabilities-and-fallback-context.md).

**Confirmed responsibility split:** The Context Manager prepares the context candidate. The Provider Adapter translates it into the provider format and reports problems to the Model Router. The Router selects the fallback model, runs the next attempt, and stops on cycles or when the maximum attempt limit is reached. The Router owns this loop because it knows the fallback targets. This replaces the earlier proposal in which the adapter invoked the policy and the Context Manager drove fallback.

**Confirmed:** On a local pre-dispatch budget overrun for the primary, rebuild the context once on the same model. If the rebuilt candidate still exceeds the budget, return an error without dispatching or starting fallback. This reserves fallback initiation for eligible provider failures.

**Confirmed:** If local estimation passes and the provider explicitly rejects the request because of its context limit, the Router advances directly to the next eligible fallback. This case leaves the same-model rebuild unused if it was still available.

**Confirmed:** On a provider `503` before any output, the Router retries the same model once and advances to the next eligible fallback if the retry also returns `503` before output. This gives the model one chance to recover from a transient error before switching.

**Confirmed:** The routing limit counts distinct model targets, including the primary. A same-model retry uses its separate per-model allowance. With a two-model limit, two pre-output `503` responses from the primary still leave room to try the fallback.

**Confirmed:** If a provider stream fails after partial output is delivered, the Router tries the next eligible fallback within routing limits. The gateway emits a simple reset event before replacement output so the client can clear the partial response. Each subsequent restart follows the same rule. The gateway must prevent fragments from abandoned attempts from appearing after the reset. Event naming and wire format remain open.

**Confirmed:** If no eligible fallback remains after a stream interruption, emit a terminal error and close the stream. The client discards any partial response and displays the error.

**Confirmed:** Admit models with local-only estimates. Use a shared counting library and describe the counting method in model capabilities. Use local estimation on the normal path to avoid an extra API call.

**Proposed follow-up:** Compare local estimates with the provider preflight count where available and update model-specific estimation when discrepancies are observed. Sampling, tolerance, calibration, and use of post-generation usage remain open. Eligible failure classes, attempt limit details, and capability sourcing for incomplete provider metadata remain open.

**Evidence reviewed:** Structured preflight counting is documented for OpenAI Responses, Anthropic Messages, Gemini, Mistral Responses, and Amazon Bedrock Runtime. Cohere and xAI document text tokenization, while DeepSeek documents offline estimation. Treat structured preflight support as specific to the API and model. Local estimates can drift if tokenization or request framing changes. Provider calls were not exercised.

## Decision ledger

**Confirmed:** On a classified `unsupported_capability` before output, the Router may try the next eligible target whose declared capabilities satisfy the original request. This preserves the requested capability while allowing recovery from a model-specific rejection.

**Confirmed correction:** Reject the request before dispatch if the primary lacks required capability metadata or is known to lack a required capability. Neither condition triggers fallback or an in-request lookup. This replaces the earlier rule to skip a known-incompatible primary and preserves the learner's boundary that fallback starts after an eligible provider failure.

**Confirmed:** Option C. The Provider Adapter normalizes provider-specific errors into shared failure categories because this is part of response translation. Known categories simplify Router decisions. An unclassified provider `400` before output terminates the request. The trade-off discussed was avoiding additional calls when the failure scope is unknown.

| ID | Decision | Status | Rationale / note |
|---|---|---|---|
| LEARN-001 | Architecture-first, Socratic mentoring; routine implementation delegated to Codex | confirmed | Focus on design, patterns, maintainability and verified behavior |
| TECH-001 | TypeScript primary | confirmed | Existing expertise, strong agent ecosystem; Python as-needed |
| PLAN-001 | First three learning repositories | confirmed | Progressive fundamentals: LLM infrastructure, tools/loops, memory/state |
| FR-CM-01 | Client-selected context policy | confirmed principle | Client knows use case; gateway enforces limits and trust boundaries |
| [ADR-001](docs/adr/ADR-001-client-selected-context-policy.md) | Public policy identifier, per-request resolution and default, response metadata, and common validation | accepted | Internal resolution structure and metadata wire format remain open |
| FR-CM-02 | Shared model capabilities contract (B) | confirmed principle | Normalize heterogeneous provider metadata |
| FR-CM-02 | Context Manager prepares the candidate, Adapter translates and reports failures, Router owns fallback and termination | confirmed | Keep context preparation with the Context Manager and fallback selection with the Router |
| [ADR-002](docs/adr/ADR-002-model-capabilities-and-fallback-context.md) | Capabilities contract, context preparation, retry and fallback, stream reset and terminal failure | accepted | Additional failures, missing capability sources, and stream wire format remain open |
| CAPSTONE | Incident Investigator / Business Assistant / other | open | Choose after foundations |

## Learning and implementation evidence
- The learner reported pushing the roadmap to GitHub. The local worktree was inspected and was clean at session start. Remote state was not verified.
- The local `async-llm-gateway` contains conversation and context-budget source files, three experiment scripts, and `src/tests/context-budget-manager.test.ts`. `npm test` runs the scripted gateway tests.
- The learner explicitly approved the [first local implementation increment](docs/specs/001-local-gateway.md). The TypeScript gateway and scripted-adapter tests exercise context policy, validation, budget handling, normalized provider failures, retries, and fallback. `npm test` passed 10 tests and strict type checking passed for `src`.
- Full-project type checking reports existing errors in `experiments/02-inference.ts`. Live provider integrations, streaming, and production tokenizer calibration were deferred and remain unverified.
- Suggested 24-week schedule is a plan, not proof of attended sessions or completed tasks.

## Next steps
1. Publish the approved [Gateway CI workflow](.github/workflows/gateway-ci.yml) after commit/push authorization, then verify its GitHub Actions run and review the remaining Sprint 1 definition-of-done checks. The workflow uses Node 24 and runs `npm ci`, `npm test`, and `npm run typecheck`. Local verification passed on Node 20 with offline installation, 15 tests, and scoped type checking. The learner's successful [OpenAI smoke check](docs/specs/002-validated-openai-gateway.md) returned `OK`, effective policy `recent`, and 2,351 ms elapsed.
2. Resolve capability sourcing, fallback eligibility, and per-attempt validation.
3. Agree on detailed contracts and accepted ADR(s) before implementation.
4. On explicit approval, create a small implementation spec and then delegate coding/test generation to Codex.
5. Update this checkpoint and append a dated entry in `docs/learning-log.md` before ending the session.

## Resume prompt
> Read AGENTS.md, HANDOVER.md, LEARNING_STATE.md, and the active ADRs. Review the first sprint outcome after Module 01 and agree on the next gateway increment before coding. Ask one architectural question at a time. Update the checkpoint and report course completion using the recorded roadmap metric.
