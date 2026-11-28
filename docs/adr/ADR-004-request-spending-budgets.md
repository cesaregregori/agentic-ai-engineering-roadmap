# ADR-004 — Request spending budgets

**Status:** Accepted (decision scope below)

**Date:** 2026-11-28

## Decision

Support two spending modes. Strict mode shares the ceiling across the primary, retries, and fallbacks of a client request. Per-attempt mode applies the ceiling independently before each dispatch, so cumulative request cost may exceed it. The learner chose this distinction by analogy with explicit strict modes in programming languages.

In strict mode, retain the reservation for a dispatched attempt while its usage is unknown. For a 10-cent request, a timed-out primary with a 6-cent reservation leaves 4 cents available and blocks a fallback requiring 5 cents.

When a defensible upper cost bound is unavailable, strict mode allows dispatch if the available estimate fits the remaining allowance. The admission ceiling governs budget accounting at dispatch time. Actual provider charges may exceed it.

Replace a dispatched attempt's reservation with its actual cost once available. Subsequent strict-mode admission uses known actual costs and reservations for attempts whose actual costs are still unknown. For example, replacing a 6-cent reservation with an 8-cent actual cost against a 10-cent ceiling leaves 2 cents and blocks a 3-cent fallback.

## Open details

Default mode, cost estimation inputs, and public contract naming remain open. Implementation and runtime behavior are unverified.
