# ADR-001 — Client-selected context policy

**Status:** Accepted (decision scope below)

**Date:** 2026-11-28

## Context
Different clients need different approaches to conversation context (recent history, summarization, retrieval, hybrid). The gateway must support multiple providers/models while enforcing budgets, tool integrity and trust boundaries.

## Decision
The **client selects a context policy using the gateway API**, because the client knows the use case and required behavior.

If the client explicitly requests an unsupported policy, return an error before dispatch. This preserves the client's explicit policy choice.

Resolve the context policy for each client request. An omitted policy selects `recent`, the documented initial default, even when a previous request in the same conversation selected a different policy. Keep the effective policy fixed across retries and fallbacks of the same request.

Return the effective policy in response metadata, including when the default was applied. The client retains that metadata with the corresponding turn if it needs historical lookup.

Expose `recent` as a stable public policy identifier. It prioritizes recent conversation turns. Internal implementation changes can preserve the identifier as long as its public meaning remains stable.

The Context Manager validates the candidate after policy selection and before handing it to the Provider Adapter. This common validation preserves required application instructions and the current user request, checks message order and role integrity, and ensures tool results retain their corresponding calls. The adapter checks the estimated token budget on the provider-formatted payload under [ADR-002](ADR-002-model-capabilities-and-fallback-context.md).

## Alternatives and trade-offs
- Provider adapter owns context selection: localizes provider behavior, but can duplicate selection policy and make behavior inconsistent across providers.
- Gateway centrally chooses a policy: simpler central administration, but limits client-specific needs.
- Client chooses policy **identifier**: flexibility and explicit behavior with some contract/versioning overhead.

## Consequences / risks to validate
- Prevent the API from exposing implementation class names or internal configuration knobs.
- Prevent client policy choice from bypassing model budgets, instruction authority or authorization.
- Preserve the effective policy across routing changes under [ADR-002](ADR-002-model-capabilities-and-fallback-context.md).
- Define policy negotiation errors, visibility of truncation, and provider-specific token accounting.

## Open details
The internal form of policy resolution and the response metadata wire format remain open. Additional policies are future options. Implementation and runtime behavior remain unverified.
