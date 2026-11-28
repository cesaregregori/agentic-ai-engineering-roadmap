import type { Message } from "../domain/conversation.js";
import { buildContext, ContextBudgetExceeded } from "./context-budget-manager.js";

export interface ModelCapabilities {
  inputBudget: number;
  supportedCapabilities: readonly string[];
  countTokens: (input: string) => number;
}

export type ProviderFailure =
  | "context_limit"
  | "unsupported_capability"
  | "unavailable"
  | "unknown_bad_request"
  | "provider_error";

export type ProviderResult =
  | { ok: true; content: string }
  | { ok: false; reason: ProviderFailure };

export interface ProviderAdapter {
  prepare(
    messages: readonly Message[],
    countTokens: ModelCapabilities["countTokens"],
  ): { payload: string; estimatedInputTokens: number };
  dispatch(payload: string): Promise<ProviderResult>;
}

export interface ModelTarget {
  id: string;
  capabilities: ModelCapabilities;
  adapter: ProviderAdapter;
}

export interface GatewayRequest {
  messages: readonly Message[];
  context?: { policy?: string };
  requiredCapabilities?: readonly string[];
}

export type GatewayResult =
  | { ok: true; content: string; metadata: { policy: "recent" } }
  | {
      ok: false;
      reason: ProviderFailure | "unsupported_policy" | "local_budget" |
        "invalid_context" | "incompatible_primary" | "no_target";
    };

export async function runGateway(
  request: GatewayRequest,
  targets: readonly ModelTarget[],
  maxModels: number,
): Promise<GatewayResult> {
  const policy = request.context?.policy ?? "recent";
  if (policy !== "recent") return { ok: false, reason: "unsupported_policy" };

  const seen = new Set<string>();
  let lastFailure: GatewayResult & { ok: false } = { ok: false, reason: "no_target" };

  for (const target of targets) {
    if (seen.size >= maxModels || seen.has(target.id)) break;
    const isPrimary = seen.size === 0;
    seen.add(target.id);
    const { capabilities, adapter } = target;
    if (!(request.requiredCapabilities ?? []).every((name) =>
      capabilities.supportedCapabilities.includes(name),
    )) {
      if (isPrimary) return { ok: false, reason: "incompatible_primary" };
      continue;
    }

    let budget = capabilities.inputBudget;
    let payload: string | undefined;
    for (let preparation = 0; preparation < 2; preparation++) {
      let candidate: ReturnType<typeof buildContext>;
      try {
        candidate = buildContext(
          request.messages,
          { maxInputTokens: budget, reservedOutputTokens: 0 },
          (message) => capabilities.countTokens(message.content),
        );
      } catch (error) {
        if (!(error instanceof ContextBudgetExceeded)) {
          return { ok: false, reason: "invalid_context" };
        }
        break;
      }

      const prepared = adapter.prepare(candidate.messages, capabilities.countTokens);
      const overrun = prepared.estimatedInputTokens - capabilities.inputBudget;
      if (overrun <= 0) {
        payload = prepared.payload;
        break;
      }
      budget = Math.min(budget - 1, candidate.estimatedInputTokens - overrun);
    }

    if (payload === undefined) {
      if (isPrimary) return { ok: false, reason: "local_budget" };
      continue;
    }

    let result = await adapter.dispatch(payload);
    if (!result.ok && result.reason === "unavailable") {
      result = await adapter.dispatch(payload);
    }
    if (result.ok) return { ok: true, content: result.content, metadata: { policy } };
    lastFailure = result;
    if (result.reason === "unknown_bad_request" || result.reason === "provider_error") {
      return result;
    }
  }

  return lastFailure;
}
