# ADR-006 — Typed stream events

**Status:** Accepted (decision scope below)

**Date:** 2026-11-28

## Decision

Deliver text fragments, resets, successful completion, and terminal errors on one ordered stream of typed events. This gives text and control events a shared order. A reset precedes replacement text and late fragments from abandoned attempts are suppressed, as required by [ADR-002](ADR-002-model-capabilities-and-fallback-context.md).

Only an explicit successful completion event indicates success. Treat transport closure before any terminal event as an interrupted response.

For strict citation requests, buffer generated answer text until citation verification succeeds. If verification fails or is interrupted, discard the buffered answer and emit a terminal error. If verification is inconclusive and the source passage is available, attach it to the error as diagnostic evidence under [ADR-005](ADR-005-common-provider-capabilities.md).

## Open details

Event names, wire encoding, and buffer limits remain open. Implementation and runtime behavior are unverified.
