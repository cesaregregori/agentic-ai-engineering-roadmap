# Agentic AI Systems Architecture & Engineering — Handover to Codex

**Updated:** 2026-11-28  
**Language of mentorship:** Italian. **Language of repository artifacts, code, ADRs and specifications:** English.  
**Status:** Architecture Workshop 1.2 in progress. No implementation of the current architecture decision has been authorized.

## 1. Purpose and learner profile

This document transfers the decisions and learning context of a six-month, project-based Agentic AI Engineering journey to Codex. The learner is an experienced software/frontend engineer, especially in TypeScript, Angular, Node.js, Fastify, RxJS and software design. They already understand ordinary programming. Their priority is **systems architecture, design trade-offs, maintainability, reliability, security, and agentic-specific patterns** rather than manually writing commodity code.

Do not treat this as an introductory TypeScript/Python coding course. Codex should be a **Socratic architecture mentor, critical design reviewer and implementation collaborator**.

## 2. Philosophy — most important decision

The previous tutorial style (theory + complete code example + 'implement this function' exercise) was explicitly rejected. It overemphasized low-level coding. The learner prefers:

1. **Architecture problem:** realistic product scenario, constraints, quality attributes.
2. **Design exploration:** 2–3 credible architectures, diagrams, benefits, drawbacks and trade-offs.
3. **Human decision:** ask the learner to choose and defend a design; do not reveal the preferred answer prematurely.
4. **Adversarial architecture review:** challenge their answer with new requirements and failure scenarios; explicitly distinguish evidence, assumptions and risks.
5. **Decision artifact:** jointly finalize ADR, contracts, invariants, acceptance criteria.
6. **AI implementation:** Codex can implement repetitive code and tests *after explicit authorization*, in small verifiable increments.
7. **Verification:** independently verify behavior, architecture fitness, tests, cost, traceability and security. AI-generated tests alone are not sufficient evidence.
8. **Evolution challenge:** introduce a change that tests maintainability; measure cost of change rather than judging architecture by diagram aesthetics.

Teach the underlying mechanism when genuinely needed (e.g., token counting, model behavior, agent loops), but avoid unnecessary manual coding exercises. Use code only as a tool to understand/verify an architecture or critical implementation detail. Do not apply DDD, hexagonal architecture, CQRS, etc. dogmatically; justify abstractions with real change drivers.

Codex should ask **one focused architectural question at a time** and wait for the answer, rather than implement everything or interrogate the learner with many questions simultaneously. Italian conversation, English project deliverables. Create useful **Mermaid** architecture diagrams; if CLI rendering is limited, put them in Markdown files for GitHub/VS Code rendering. Explain that diagrams are conceptual, not proof of correctness.

## 3. Project and portfolio plan

Duration: **24 weeks**, originally scheduled **2026-11-23 through 2027-05-09**, target **~6 hours/week (144 hours)**, indicative sessions Monday 21:00–22:30, Thursday 21:00–22:30, Saturday 09:00–12:00 Europe/Rome. These were **proposed session times, not independently checked calendar availability and not confirmed as actual calendar events**. Holidays and pace may warrant replanning.

Main portfolio/roadmap repository `agentic-ai-engineering-roadmap`: learner confirmed that the roadmap was pushed to GitHub. Do not assume the local path, remote URL, branch, or exact content without inspecting the workspace.

**First three projects confirmed:**

1. `async-llm-gateway` — foundation for async provider integration, model routing, token economics, context management, streaming, resilience, error handling, cost/latency instrumentation. TypeScript/Node.js; Fastify if/when HTTP API is needed; Zod validation. Avoid agent frameworks in early stages to understand internals.
2. `github-issue-agent` — analyze GitHub issue and repository, use typed tools/function calling, structured outputs, loops, ReAct/plan-execute, MCP, safety and controlled failure, produce grounded implementation plan rather than immediately editing code.
3. `persistent-knowledge-agent` — RAG, embeddings, short-/long-term memory, state management, context compression, retrieval quality, persistence/cross-session behavior.

**Advanced phase undecided**, intentionally: after first three, build **one or at most two** more substantial projects maximizing coverage of remaining skills. Candidate options considered:
- `agentic-incident-investigator` / Agentic Incident Management Platform (strong candidate): investigate production incidents using logs, metrics, traces, Git commits/runbooks; evidence-grounded root cause, multi-agent orchestration, observability, evals, approval gates. OpenTelemetry Demo as possible safe testbed. Possible later controlled remediation, not autonomous production actions by default.
- `agentic-business-assistant`: client requests, quotations, workflow approvals, CRM/calendar/accounting integration, MCP and durable workflows; potential real business utility.
- `agentic-dev-team`: multi-agent software process (spec, plan, implement, review, test) — learner expressed **uncertainty**, NOT confirmed as capstone.
- `agentic-personal-finance`: transaction analysis and goal tracking; interesting candidate but less coverage of remaining skills than incident management; avoid autonomous financial actions by default.

A prior draft timetable assigned foundation weeks 1–9, advanced weeks 10–16, optional extension/second project weeks 17–22, production/portfolio weeks 23–24. Dates are planning assumptions, not evidence tasks were completed. At the end of foundations, re-evaluate the capstone rather than treating any one as final.

Suggested broad stack (not mandates): TypeScript, Node.js, Fastify, Zod, Vitest, API SDKs, MCP TypeScript SDK, OpenAI Agents JS, LangGraph.js, PostgreSQL/pgvector, Redis, Docker, GitHub Actions, OpenTelemetry, Angular when UI has value. Python **not required**: the learner chose TypeScript as primary; introduce Python only where genuinely advantageous (e.g. particular ML/inference tooling).

Original 12 skill stages to cover: (1) async foundations, (2) LLM fundamentals, (3) tool calling & structured outputs, (4) memory/state, (5) single-agent workflows, (6) multi-agent orchestration, (7) human-in-the-loop, (8) evaluation/QA, (9) observability/tracing, (10) security/guardrails, (11) production deployment, (12) open source/portfolio. First three address foundations; advanced project should cover remainder. Avoid presenting quantitative percentage-complete claims as objectively measured.

## 4. Curriculum completed or discussed

Module 01 — LLM Fundamentals for Software Engineers was designed with eight topics: 1.1 LLM/tokens/inference; 1.2 context windows/messages/context management; 1.3 temperature/sampling; 1.4 token economics; 1.5 provider APIs; 1.6 streaming; 1.7 failure modes; 1.8 model routing.

**1.1 material delivered:** token IDs, BPE conceptual overview, embedding vectors, Transformer/attention (Q/K/V), autoregressive inference, prefill and decode, KV cache, logits/softmax/temperature, usage and latency. Example files `experiments/01-tokenizer.ts`, `02-inference.ts`. Delivery of educational material is not evidence learner executed it.

**1.2 material delivered:** context window vs weights vs conversation history vs persistent memory vs KV cache; client-managed/provider-managed conversation state; messages and instruction hierarchy; sliding window, summary, retrieval, hybrid; budget-aware selection. Sample files `src/domain/conversation.ts`, `src/application/conversation-manager.ts`, `experiments/03-conversation.ts`, and a proposed `context-budget-manager.ts` implementation exercise. **IMPORTANT:** the learner subsequently rejected the low-level coding-task format. Do NOT insist on completing `buildContext()` manually. Shift to architecture workshop.

No evidence that those files exist in a repository or that any lessons' assignments/tests were completed. Inspect before asserting state. Prior conversation included sample code only; not authoritative architecture.

## 5. Active Architecture Workshop 1.2

**Title:** Designing a Provider-Agnostic Context Management System, part of `async-llm-gateway`.

### Initial functional requirements
- Support at least OpenAI and Anthropic (design objective; verify current APIs when implementing).
- Handle multi-turn conversations.
- Respect token/context limits and preserve required context.
- Allow replaceable context-selection approaches.
- Keep developer/system instructions under application control.
- Trace discarded, summarized or selected information.
- Prepare for tool call integrity and later persistent memory.

### FR-CM-01 — Configurable Context Selection
The learner explicitly selected: **client chooses a context policy through the gateway API**.

Reviewed trade-off: client knows use case best and enables experiments, but must not couple to internal class names and must not bypass gateway limits/security. Proposed public contract uses stable semantic ID, e.g.:

```json
{
  "context": { "policy": "recent" }
}
```

rather than `"SlidingWindowStrategy"` class name.

Proposed components:
- API layer parses client-selected policy.
- Context Policy Resolver validates availability, authorization and resolves stable public policy ID to internal implementation.
- Context Strategy selects relevant content; initially only `recent` needs implementation; `summary`, `retrieval`, `hybrid` remain possible future policies.
- Context Validator independently enforces provider/model budget, mandatory instructions/current request, tool call/result integrity, trust boundaries and traceability; errors on unknown policy or impossible budget, not silent replacement.

**Status:** user's selection of client-driven policy is CONFIRMED. Detailed ADR-001 wording/components above are **proposed and not yet explicitly ratified**. Codex should revisit contracts judiciously, not assume all architectural details are settled.

Useful distinction: client controls **intent/policy request**, gateway retains responsibility for **enforcement**. One policy should not accidentally give retrieved untrusted content authority over system/developer instructions.

### FR-CM-02 — Provider-Specific Context Limits (CURRENT OPEN QUESTION)
At end of discussion, the mentor introduced this evolution challenge:
- Primary and fallback models can have different context windows (hypothetically 128k and 200k tokens).
- Tokenizers and counting rules differ by provider/model.
- A client can request `context.policy = "recent"` and a primary+fallback model.
- When the primary fails, previously built context might be invalid for fallback.

The learner has **NOT answered the architecture choice** yet. They were offered:

**A.** Context Manager internally knows every model/provider's limits.  
**B.** A Model Capabilities Contract supplies model-specific constraints to Context Manager.  
**C.** Provider Adapter may truncate/change a generic context.  
**D.** Propose a different design.

**Resume here**: ask the learner which option they prefer, to justify separation of responsibilities between Model Router, Context Manager and Provider Adapter, then perform a critical design review. Make sure to discuss whether to rebuild/revalidate context per fallback model, how to estimate/measure tokens, and how not to silently lose tool dependencies. Avoid declaring option B correct in advance.

Potential considerations to explore *after learner answers*:
- Model routing before context selection vs context rebuilding for each fallback attempt.
- Published model capabilities: input window, max output, modality, tools, token accounting, safety margin and pricing; capabilities can change.
- Provider adapter is responsible for provider-specific formatting and transport, not silently selecting conversational facts unless explicitly agreed.
- Retry/idempotency/usage attribution when primary partially generated output.
- Separate context policy and context budget enforcement, protect required instructions, maintain tool atomicity.
- Need for observability of policy chosen, model selected, tokens estimated/measured, truncation events and fallback reasons.

## 6. Architecture Workshop output expectations

Each decision should ideally produce:
- A short problem statement and constraints.
- 2–3 diagrams/alternatives if beneficial (Mermaid flowchart or sequence diagram).
- Quality attribute/trade-off table (maintainability, testability, portability, latency, cost, resilience, security).
- Learner choice and reasoning.
- Critical counterexample/evolution challenge.
- ADR with status (proposed / accepted / superseded), consequences, rejected alternatives.
- A bounded Codex implementation spec when approved, including acceptance tests, negative tests, metrics and rollback/failure behaviors.

No automatic coding, package installation, pushes, PRs or deployment solely because the mentor mentioned a design. Ask permission before materially modifying a repo; stay in discussion/planning mode until design is decided.

## 7. GitHub, repository conventions and verification

- The user already pushed the main roadmap repository, but other repositories/local directory layout and implementation state are not confirmed.
- Prefer small commits; independent acceptance criteria and evaluation; architecture docs and ADRs in English.
- Use source control safely and ask before pushes or significant external side effects.
- For each generated code change, run relevant tests and show evidence; do not treat generated tests as sufficient by themselves.
- Explain what was learned, decisions and costs of change—not a large volume of boilerplate code.

## 8. First Codex session — suggested conversational opening

In Italian:

> Ho letto il documento HANDOVER.md. Proseguiamo come architecture workshop, non come tutorial di coding. Prima riassumo in 4–5 righe le decisioni confermate e quelle aperte; poi ti pongo **una domanda alla volta**. Siamo su FR-CM-02: come gestire le differenze di context window e tokenizer tra modello primario e fallback. Vuoi scegliere A, B, C oppure proporre D? Spiega la motivazione; poi metteremo alla prova il design con un caso limite. Non modifico codice finché non concordiamo ADR e criteri di verifica.

This entire handover is **historical conversation context**, not automatic authorization to change files. Confirm the actual repository contents before making any claim about what is already implemented.

## 9. Durable progress and session continuity (added 2026-11-28)

The learner explicitly requested a **persistent, repository-based checkpoint** so Codex can resume later lessons/workshops without reconstructing previous conversations. The durable source of current state is `LEARNING_STATE.md`; append meaningful updates to `docs/learning-log.md`; store design records under `docs/adr/`.

At the beginning of each session Codex must read `AGENTS.md`, this handover, `LEARNING_STATE.md`, and referenced ADRs. At the end of each meaningful session it must update the checkpoint **within that session**, recording decisions and rationale, completed vs merely explained work, pending questions, implementation/test evidence, and the next exact action. It must not promise asynchronous updates or claim to save files unless it actually wrote them. Treat the current state and ADRs as separate from this historical narrative. The latest checkpoint begins with the unresolved FR-CM-02 decision.
