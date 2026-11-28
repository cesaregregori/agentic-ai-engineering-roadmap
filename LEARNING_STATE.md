# Learning State — Current Checkpoint

**Updated:** 2026-11-28  
**Status:** IN PROGRESS — architecture discussion; implementation not authorized  
**Active project:** `async-llm-gateway`  
**Curriculum:** Module 01, Lesson 1.2 — Context Window, Messages & Context Management  
**Current workshop:** Designing a Provider-Agnostic Context Management System

## Last confirmed progress
- The learner chose TypeScript/Node.js as primary stack; Python is optional when there is a justified need.
- The learner rejected routine manual coding assignments in favor of architecture/design mentoring, critical reviews, AI-assisted implementation and independent verification.
- First three planned projects are confirmed: `async-llm-gateway`, `github-issue-agent`, `persistent-knowledge-agent`. The final one or two projects are **not selected**.
- Lesson 1.1 and the original lesson 1.2 were **explained**; this does not establish completed exercises, successful API calls or repository code.
- **FR-CM-01 confirmed principle:** the **client selects the context-management policy via the API**. Client expresses intent; gateway retains authorization, context-limit and invariant enforcement.
- Stable public policy identifier (e.g., `recent`) instead of implementation class names is **proposed**, not explicitly ratified.
- Policy Resolver / Context Strategy / Context Validator separation is **proposed**, not explicitly ratified.

## Precise stop point — NEXT QUESTION (FR-CM-02)
A primary model and fallback model have different context windows, tokenizers and token-accounting rules. A context constructed for the primary might not fit the fallback. How should the system assign responsibility between **Model Router**, **Context Manager** and **Provider Adapter**?

Offer these options and invite a reasoned choice:
- **A:** Context Manager directly knows each model/provider's constraints.
- **B:** A separate Model Capabilities Contract supplies constraints to Context Manager.
- **C:** Provider Adapter can modify/truncate a generic context.
- **D:** The learner proposes another architecture.

**No learner selection recorded for FR-CM-02.** Do not imply that B (or anything else) has been chosen. After learner answers, critique the design using a fallback case, budget estimation error and tool-call/result integrity; then work toward an ADR.

## Decision ledger
| ID | Decision | Status | Rationale / note |
|---|---|---|---|
| LEARN-001 | Architecture-first, Socratic mentoring; routine implementation delegated to Codex | confirmed | Focus on design, patterns, maintainability and verified behavior |
| TECH-001 | TypeScript primary | confirmed | Existing expertise, strong agent ecosystem; Python as-needed |
| PLAN-001 | First three learning repositories | confirmed | Progressive fundamentals: LLM infrastructure, tools/loops, memory/state |
| FR-CM-01 | Client-selected context policy | confirmed principle | Client knows use case; gateway enforces limits and trust boundaries |
| ADR-001 | Exact public contract, resolver/validator design | proposed | Needs joint ratification |
| FR-CM-02 | Provider-specific context limits + fallback responsibility | open | Next architecture decision |
| CAPSTONE | Incident Investigator / Business Assistant / other | open | Choose after foundations |

## Learning and implementation evidence
- The roadmap repository was reported pushed to GitHub by the learner. Actual worktree/remote and contents have **not** been independently inspected in this session.
- No confirmed existence, execution, test results, or commit for `async-llm-gateway` modules, example scripts or the context-budget implementation.
- No approved production code changes for the architecture workshop.
- Suggested 24-week schedule is a plan, not proof of attended sessions or completed tasks.

## Next steps
1. Ask one question: choose A/B/C/D for FR-CM-02 and justify responsibility boundaries.
2. Challenge the reasoning; discuss model capability discovery, recalculating context on fallback, safety margin and non-loss of tool dependencies.
3. Agree on detailed contracts and accepted ADR(s) before implementation.
4. On explicit approval, create a small implementation spec and then delegate coding/test generation to Codex.
5. Update this checkpoint and append a dated entry in `docs/learning-log.md` before ending the session.

## Resume prompt
> Read AGENTS.md, HANDOVER.md, and LEARNING_STATE.md. Resume Architecture Workshop 1.2 from FR-CM-02. Summarize the confirmed design constraints, ask me one architectural question at a time, challenge my reasoning, and do not implement before an agreed ADR and my approval. Update the checkpoint at the end of the session.
