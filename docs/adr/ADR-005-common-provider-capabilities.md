# ADR-005 — Common provider capabilities

**Status:** Accepted (decision scope below)

**Date:** 2026-11-28

## Decision

Expose gateway-defined capabilities in the common request contract (option A). Provider-specific translation belongs behind the adapter boundary. The learner selected this direction without yet stating a rationale.

An eligible fallback may provide citations reconstructed and verified by the gateway. The learner accepted a different mechanism from native provider citations because the fallback is the second choice after provider failure.

Label a citation verified only after checking the source reference and whether the cited passage supports its associated claim. If verification is inconclusive and the passage is available, return the passage and explicitly report the inconclusive status.

An inconclusive result means the cited passage was found but offers insufficient evidence to confirm or contradict the associated claim. In strict citation mode, this makes the response invalid and the gateway attaches the passage. In normal citation mode, the response remains valid with an explicit warning and the passage. Citation validation modes apply independently of the request spending modes in [ADR-004](ADR-004-request-spending-budgets.md).

A passage that contradicts the associated claim invalidates the response in both strict and normal citation modes.

## Open details

Define compatibility evidence before allowing a fallback to claim support, and define the public response format. Implementation and tests remain unverified.
