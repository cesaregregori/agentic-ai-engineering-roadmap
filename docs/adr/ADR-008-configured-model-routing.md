# ADR-008 — Configured model routing

**Status:** Accepted (decision scope below)

**Date:** 2026-11-28

## Decision

Use configured priority order for automatic model selection in the first version. Select eligible targets in that order, with capability, budget, and deadline checks as applicable. Preserve [ADR-002](ADR-002-model-capabilities-and-fallback-context.md) for an explicitly selected primary. The learner has not yet stated a rationale for the ordering choice.

Resolve the configured route order at request start and retain it through retries and fallbacks. Configuration updates apply to subsequent requests. This keeps the ordering of an in-flight request reproducible. Evaluate current request eligibility, including remaining time and spending allowance, before each dispatch.

## Open details

Configuration format and reload mechanism remain open. Implementation and runtime behavior are unverified.
