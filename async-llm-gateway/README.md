# Async LLM Gateway

Run `npm ci` and `npm test` from this directory with Node.js 20 or later. The tests use scripted adapters and a simulated OpenAI HTTP transport.

The async TypeScript entry point, `runValidatedGateway`, accepts text-only user and assistant history ending in a user message. Application instructions and model targets come from trusted configuration. The Router owns retries and fallback. The OpenAI adapter uses a local estimate and sends a non-streaming Responses request with provider truncation disabled. Local token estimates can differ from provider accounting.

## Live smoke check

Set `OPENAI_API_KEY` in the environment and set `LLM_MODEL` to an available Responses model compatible with the `o200k_base` encoding, developer instructions if configured, and the requested output limit. Run `node --import tsx experiments/04-gateway-smoke.ts`. The script sends a short synthetic prompt, prints the outcome and elapsed time, and uses a single model. The Router can retry once if the provider returns HTTP 503. The SDK's own retries are disabled.
