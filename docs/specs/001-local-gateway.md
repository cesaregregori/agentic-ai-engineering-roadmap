# First local gateway increment

**Scope:** Exercise ADR-001 and ADR-002 through a TypeScript request entry point and scripted adapters. Inputs contain trusted, role-tagged conversation history and model targets in routing order. Keep the effective policy fixed for the request. Rebuild each model candidate from the original history. A model's capabilities provide its effective input budget and a local counting method.

**Acceptance:** Default to `recent` and return it in response metadata. Reject unsupported policies and incompatible primary capabilities before dispatch. Preserve required instructions and the current turn, retain recent history in chronological order, and validate tool calls and results as a unit. Check the prepared provider payload. Allow one rebuild per model on a local overrun. An exhausted local primary budget causes zero dispatches. A normalized provider context-limit rejection can advance to a compatible fallback within the distinct-model limit. Verify the previously agreed pre-output 503 retry and terminal unknown 400 using scripted outcomes.

**Deferred:** Live integrations, streaming, and production tokenizer calibration. The scripted fixtures use deterministic estimates.
