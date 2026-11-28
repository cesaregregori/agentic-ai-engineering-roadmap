# ADR-003 — Semantic sampling profiles

**Status:** Accepted (decision scope below)

**Date:** 2026-11-28

## Context

Clients may request reduced variation in repeated classifications. Sampling controls and their effects can differ across model targets. [ADR-002](ADR-002-model-capabilities-and-fallback-context.md) requires fallback targets to honor required capabilities.

## Confirmed choice

Expose a semantic objective to reduce response variation (option A). The gateway maps that objective to appropriate model-specific controls, such as a temperature value where supported. This follows the semantic API approach used by context policies. The learner initially favored explicit temperature because it is familiar, then chose to keep provider-specific controls behind the gateway contract.

Treat the sampling objective as best effort on fallback. An otherwise eligible fallback can use its model defaults when an equivalent sampling control is unavailable.

Return the effective sampling outcome in response metadata. Identify the applied semantic profile when it was applied, or model defaults when the responding target could not apply it. This follows the effective context policy reporting in [ADR-001](ADR-001-client-selected-context-policy.md).

## Open details

Profile naming, model-specific mappings, and the metadata wire format remain open. Implementation and runtime behavior are unverified.
