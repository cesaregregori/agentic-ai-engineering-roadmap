# Learning State — Current Checkpoint

**Updated:** 2026-11-28  
**Status:** IN PROGRESS — first local increment implemented and verified with scripted adapters

**Active project:** `async-llm-gateway`  
**Curriculum:** Module 01, Lesson 1.2 — Context Window, Messages & Context Management  
**Current workshop:** Designing a Provider-Agnostic Context Management System

## Last confirmed progress
- The learner chose TypeScript/Node.js as primary stack; Python is optional when there is a justified need.
- The learner rejected routine manual coding assignments in favor of architecture/design mentoring, critical reviews, AI-assisted implementation and independent verification.
- First three planned projects are confirmed: `async-llm-gateway`, `github-issue-agent`, `persistent-knowledge-agent`. The final one or two projects are **not selected**.
- Lesson 1.1 and the original lesson 1.2 were **explained**; this does not establish completed exercises, successful API calls or repository code.
- **FR-CM-01 confirmed principle:** the **client selects the context-management policy via the API**. Client expresses intent; gateway retains authorization, context-limit and invariant enforcement.
- **FR-CM-01 confirmed behavior:** Reject an explicitly requested unsupported policy before dispatch. If omitted, use `recent` as the documented initial per-request default, even if an earlier request in the conversation selected a different policy. Preserve the effective policy across retries and fallbacks of the same request. Expose the effective policy in response metadata and let the client retain it with the corresponding turn for historical lookup.
- **FR-CM-01 confirmed identifier:** `recent` is the stable public identifier for the policy that prioritizes recent turns. Its implementation may change while preserving that meaning.
- **FR-CM-01 confirmed validation boundary:** The Context Manager applies common validation after policy selection and before provider translation. It checks required instructions and current request, message order and roles, and tool call/result integrity. The adapter checks the estimated token budget on the provider-formatted payload. The internal form of policy resolution remains open.

## Precise stop point — FR-CM-02 boundary review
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
- The local `async-llm-gateway` contains conversation and context-budget source files, three experiment scripts, and `src/tests/context-budget-manager.test.ts`. The package's `npm test` script is a placeholder. Execution, test results, and FR-CM-01/02 behavior remain not verified.
- The learner explicitly approved the [first local implementation increment](docs/specs/001-local-gateway.md). The TypeScript gateway and scripted-adapter tests exercise context policy, validation, budget handling, normalized provider failures, retries, and fallback. `npm test` passed 10 tests and strict type checking passed for `src`.
- Full-project type checking reports existing errors in `experiments/02-inference.ts`. Live provider integrations, streaming, and production tokenizer calibration were deferred and remain unverified.
- Suggested 24-week schedule is a plan, not proof of attended sessions or completed tasks.

## Next steps
1. Review the verified local increment against ADR-001 and ADR-002, then choose the scope of the next increment.
2. Resolve capability sourcing, fallback eligibility, and per-attempt validation.
3. Agree on detailed contracts and accepted ADR(s) before implementation.
4. On explicit approval, create a small implementation spec and then delegate coding/test generation to Codex.
5. Update this checkpoint and append a dated entry in `docs/learning-log.md` before ending the session.

## Resume prompt
> Read AGENTS.md, HANDOVER.md, and LEARNING_STATE.md. Resume Architecture Workshop 1.2 from FR-CM-02. Summarize the confirmed design constraints, ask me one architectural question at a time, challenge my reasoning, and do not implement before an agreed ADR and my approval. Update the checkpoint at the end of the session.
