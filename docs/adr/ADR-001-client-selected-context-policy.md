# ADR-001 — Client-selected context policy

**Status:** Proposed (principle confirmed; architecture details pending)  
**Date:** 2026-11-28

## Context
Different clients need different approaches to conversation context (recent history, summarization, retrieval, hybrid). The gateway must support multiple providers/models while enforcing budgets, tool integrity and trust boundaries.

## Confirmed user decision
The **client selects a context policy using the gateway API**, because the client knows the use case and required behavior.

## Proposed design (NOT YET RATIFIED)
- Accept a stable semantic policy identifier such as `context.policy: "recent"` rather than a concrete class name.
- Resolve authorized policies to internal strategies.
- Independently validate required instructions/current request, model constraints, tool-call/result consistency, source trust and traceability.
- Start with `recent`; other policies are future options, not implemented deliverables.
- Reject unknown policies explicitly rather than silently changing the requested behavior.

## Alternatives and trade-offs
- Provider adapter owns context selection: localizes provider behavior, but can duplicate selection policy and make behavior inconsistent across providers.
- Gateway centrally chooses a policy: simpler central administration, but limits client-specific needs.
- Client chooses policy **identifier**: flexibility and explicit behavior with some contract/versioning overhead.

## Consequences / risks to validate
- Prevent the API from exposing implementation class names or internal configuration knobs.
- Prevent client policy choice from bypassing model budgets, instruction authority or authorization.
- Define how policy selection interacts with dynamic model routing and fallback (FR-CM-02).
- Define policy negotiation errors, visibility of truncation, and provider-specific token accounting.

## Next decision
Finalize FR-CM-02 before accepting the full architecture for ADR-001.
