import { z } from "zod";
import type { Message } from "../domain/conversation.js";
import { runGateway, type GatewayResult, type ModelTarget } from "./gateway.js";

const requestSchema = z.strictObject({
  messages: z.array(z.strictObject({
    role: z.enum(["user", "assistant"]),
    content: z.string().refine((content) => content.trim().length > 0, {
      message: "Message content must not be blank.",
    }),
  })).min(1).refine((messages) => messages.at(-1)?.role === "user", {
    message: "The final message must be the current user request.",
  }),
  context: z.strictObject({ policy: z.string().min(1).optional() }).optional(),
  requiredCapabilities: z.array(z.string().min(1)).optional(),
});

interface GatewayConfiguration {
  targets: readonly ModelTarget[];
  maxModels: number;
  developerInstructions?: string;
}

export type ValidatedGatewayResult = GatewayResult | {
  ok: false;
  reason: "invalid_request";
  issues: { path: string; message: string }[];
};

export async function runValidatedGateway(
  input: unknown,
  configuration: GatewayConfiguration,
): Promise<ValidatedGatewayResult> {
  const parsed = requestSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      reason: "invalid_request",
      issues: parsed.error.issues.map(({ path, message }) => ({
        path: path.map(String).join("."),
        message,
      })),
    };
  }

  const { context, requiredCapabilities } = parsed.data;
  const { developerInstructions, targets, maxModels } = configuration;
  const messages: Message[] = [...parsed.data.messages];
  if (developerInstructions !== undefined) {
    messages.unshift({ role: "developer", content: developerInstructions });
  }

  return runGateway({
    messages,
    ...(context?.policy !== undefined && { context: { policy: context.policy } }),
    ...(requiredCapabilities !== undefined && { requiredCapabilities }),
  }, targets, maxModels);
}
