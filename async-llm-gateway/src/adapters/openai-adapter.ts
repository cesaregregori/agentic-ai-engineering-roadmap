import { APIError, type default as OpenAI } from "openai";
import type { ResponseCreateParamsNonStreaming } from "openai/resources/responses/responses";
import type { ProviderAdapter, ProviderFailure } from "../application/gateway.js";

export function createOpenAIAdapter(
  client: OpenAI,
  model: string,
  maxOutputTokens: number,
): ProviderAdapter {
  return {
    prepare(messages, countTokens) {
      const input = messages.map((message) => {
        if (message.role === "tool" ||
          (message.role === "assistant" && message.toolCallIds?.length)) {
          throw new Error("This adapter supports text-only conversation history.");
        }
        return { role: message.role, content: message.content };
      });
      const request: ResponseCreateParamsNonStreaming = {
        model,
        input,
        max_output_tokens: maxOutputTokens,
        store: false,
        truncation: "disabled",
        stream: false,
      };
      return {
        payload: JSON.stringify(request),
        estimatedInputTokens: countTokens(JSON.stringify(input)),
      };
    },

    async dispatch(payload) {
      // The Router passes through the payload created by prepare.
      const request = JSON.parse(payload) as ResponseCreateParamsNonStreaming;
      try {
        const response = await client.responses.create(request, { maxRetries: 0 });
        if (response.status !== "completed" || !response.output_text) {
          return { ok: false, reason: "provider_error" };
        }
        return { ok: true, content: response.output_text };
      } catch (error) {
        if (!(error instanceof APIError)) throw error;
        return { ok: false, reason: classify(error) };
      }
    },
  };
}

function classify(error: APIError): ProviderFailure {
  if (error.status === 503) return "unavailable";
  if (error.status === 400 && error.code === "context_length_exceeded") {
    return "context_limit";
  }
  if (error.status === 400) return "unknown_bad_request";
  return "provider_error";
}
