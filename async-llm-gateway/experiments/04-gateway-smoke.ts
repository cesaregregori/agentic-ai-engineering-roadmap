import OpenAI from "openai";
import { getEncoding } from "js-tiktoken";
import { createOpenAIAdapter, type OpenAIFailureDiagnostic } from "../src/adapters/openai-adapter.js";
import { runValidatedGateway } from "../src/application/validated-gateway.js";

const apiKey = process.env["OPENAI_API_KEY"];
const model = process.env["LLM_MODEL"];
if (!apiKey || !model) {
  throw new Error("Set OPENAI_API_KEY and LLM_MODEL before running the smoke check.");
}

// Use a model compatible with this encoding and a context window above this local cap.
const encoding = getEncoding("o200k_base");
const client = new OpenAI({ apiKey, timeout: 15_000 });
const diagnostics: OpenAIFailureDiagnostic[] = [];
const startedAt = performance.now();
const result = await runValidatedGateway({
  messages: [{ role: "user", content: "Reply with the single word OK." }],
}, {
  maxModels: 1,
  targets: [{
    id: model,
    capabilities: {
      inputBudget: 256,
      supportedCapabilities: [],
      countTokens: (input) => encoding.encode(input).length,
    },
    adapter: createOpenAIAdapter(client, model, 64, (diagnostic) => diagnostics.push(diagnostic)),
  }],
});
console.log(JSON.stringify({
  ...result,
  elapsedMs: Math.round(performance.now() - startedAt),
  ...(diagnostics.length > 0 && { diagnostics }),
}));
if (!result.ok) process.exitCode = 1;
