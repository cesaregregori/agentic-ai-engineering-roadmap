# ADR-007 — Timeouts and cancellation

**Status:** Accepted (decision scope below)

**Date:** 2026-11-28

## Decision

An attempt timeout before output allows one retry on the same model while the request is active and its time and spending budgets permit another call. If the retry also times out before output, try the next eligible fallback within the routing limits in [ADR-002](ADR-002-model-capabilities-and-fallback-context.md). Retain any required reservation for a dispatched attempt with unknown usage under [ADR-004](ADR-004-request-spending-budgets.md).

Client cancellation terminates the entire request. It prevents pending retries and fallbacks from dispatching and stops local in-flight processing. Propagate cancellation to the active adapter and suppress any subsequent output. Remote execution and billing can remain uncertain after dispatch.

Pre-output attempt timeout and 503 share one same-model retry allowance. For example, a timeout followed by a 503 on the retry advances to an eligible fallback instead of granting another retry on that model.

Preserve the bounded fallback chain in ADR-002. An eligible failure on a fallback target can advance to a subsequent eligible target within the routing limits, while the request is active and its budgets permit dispatch.

The overall request deadline is a dispatch cutoff. After it expires, block all new calls and let any already dispatched attempt finish. Return its successful result if one is produced, or a terminal timeout if it does not succeed. Client cancellation remains request-wide and stops local in-flight processing.

An active attempt keeps its original timeout after the dispatch cutoff, including after partial output. The cutoff does not extend that timeout. If the attempt times out after the cutoff, emit a terminal timeout and apply the partial-output discard semantics in ADR-002.

## Open details

Timeout values and configuration remain open. Implementation and runtime behavior are unverified.
