# ADR-002 — Model capabilities and fallback context

**Status:** Accepted (decision scope below)

**Date:** 2026-11-28

## Decision

Use a shared Model Capabilities Contract (option B). The learner chose to normalize provider-specific metadata so context preparation can consume a consistent model-specific contract.

The Context Manager prepares a candidate for the selected model. The Provider Adapter serializes the candidate and reports problems to the Model Router. The Router owns model selection and fallback iteration because it knows the fallback targets. It stops on cycles and at the maximum attempt limit.

Models with only local token estimates are supported. A shared library performs local estimation, and model capabilities describe the counting method. Local estimation avoids an extra provider call on the normal path.

On a locally detected pre-dispatch budget overrun, rebuild the candidate once for the same model. This preserves the selected model when optional context can be removed. Preserve mandatory messages and tool-call/result integrity as required by the workshop. The detailed policy contract is tracked in [ADR-001](ADR-001-client-selected-context-policy.md).

If the rebuilt primary candidate still exceeds the local budget, return an error before dispatch. A local budget failure does not start fallback, even when another model has a larger window.

When local estimation passes and the provider explicitly rejects the request for exceeding its context limit, the Router advances directly to the next eligible fallback without attempting a same-model rebuild.

On a provider `503` before any output, the Router retries the same model once. If the retry also returns `503` before output, the Router advances to the next eligible fallback. Other retry outcomes follow their applicable failure rules.

The routing limit counts distinct model targets, including the primary. Same-model retries use a separate per-model allowance. For example, with a two-model limit, an initial primary call and its retry still leave one model slot for the fallback.

If the stream fails after partial output is delivered and an eligible fallback remains, the Router starts a new model attempt within routing limits. The gateway emits a reset event before any replacement output. The client clears the partial response on each reset. The gateway suppresses late fragments from abandoned attempts so reset events are sufficient for the client to identify response boundaries. Event naming and wire format remain open.

If no eligible fallback remains after a stream interruption, the gateway emits a terminal error and closes the stream. The client discards any partial response and displays the error.

Each Provider Adapter maps provider-specific errors to shared failure categories. The Model Router uses the normalized result to choose a routing action. This keeps provider response translation with the adapter and lets the Router handle known failure categories consistently.

The Router terminates the request when the adapter cannot classify a provider `400` received before output. This outcome triggers neither retry nor fallback.

On a classified `unsupported_capability` before output, the Router may try the next eligible target whose declared capabilities satisfy the original request, within routing limits. This preserves the required capability while recovering from a model-specific rejection.

Before dispatching the primary, the Router rejects the request if a required capability is known to be unsupported or its support cannot be verified from the available metadata. Neither condition starts fallback or an in-request lookup. Fallback starts after an eligible provider failure, and replacement targets must satisfy the original capability requirements.

## Open details

- Define fallback eligibility for additional failure classes.
- Define event naming and wire format for stream reset and terminal errors.
- Source capabilities from provider metadata where exposed. Capability sourcing remains open for missing fields. Anthropic's Models API exposes token limits and capabilities, while OpenAI's model retrieval schema omits token limits. [Anthropic release notes](https://platform.claude.com/docs/en/release-notes/overview) · [OpenAI model retrieval reference](https://developers.openai.com/api/reference/resources/models/methods/retrieve/)

## Next review

The learner proposed a follow-up to compare estimates with provider preflight counts where available and update model-specific estimation on observed drift. The comparison schedule, tolerance, and update procedure remain open.

Implementation and tests are unverified.
