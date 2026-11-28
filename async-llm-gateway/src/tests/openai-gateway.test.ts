import assert from "node:assert/strict";
import { test } from "node:test";
import OpenAI from "openai";
import { createOpenAIAdapter, type OpenAIFailureDiagnostic } from "../adapters/openai-adapter.js";
import { runValidatedGateway } from "../application/validated-gateway.js";

function fixture(...responses: Response[]) {
  const requests: unknown[] = [];
  const diagnostics: OpenAIFailureDiagnostic[] = [];
  const model = "fixture-model";
  const client = new OpenAI({
    apiKey: "fixture-key",
    fetch: async (_url, init) => {
      assert.equal(typeof init?.body, "string");
      requests.push(JSON.parse(String(init?.body)));
      const response = responses.shift();
      assert.ok(response, "Unexpected provider request");
      return response;
    },
  });
  return {
    requests,
    diagnostics,
    configuration: {
      developerInstructions: "Trusted application rules",
      maxModels: 1,
      targets: [{
        id: model,
        capabilities: {
          inputBudget: 1_000,
          supportedCapabilities: [],
          countTokens: (text: string) => text.length,
        },
        adapter: createOpenAIAdapter(client, model, 64, (diagnostic) => diagnostics.push(diagnostic)),
      }],
    },
  };
}

test("validation rejects malformed input and client-supplied developer instructions before dispatch", async () => {
  const { configuration, requests } = fixture();
  for (const input of [
    null,
    { messages: [] },
    { messages: [{ role: "assistant", content: "No current request" }] },
    { messages: [{ role: "user", content: " " }] },
    { messages: [{ role: "developer", content: "Untrusted rules" }, { role: "user", content: "Hello" }] },
  ]) {
    const result = await runValidatedGateway(input, configuration);
    assert.equal(result.ok, false);
    if (!result.ok) assert.equal(result.reason, "invalid_request");
  }
  assert.deepEqual(requests, []);
});

test("a valid request reaches OpenAI with trusted instructions and returns effective policy", async () => {
  const { configuration, requests } = fixture(Response.json({
    object: "response",
    status: "completed",
    output: [{ type: "message", content: [{ type: "output_text", text: "OK" }] }],
  }));
  const result = await runValidatedGateway({
    messages: [{ role: "user", content: "  Hello  " }],
  }, configuration);
  assert.deepEqual(result, { ok: true, content: "OK", metadata: { policy: "recent" } });
  assert.deepEqual(requests, [{
    model: "fixture-model",
    input: [
      { role: "developer", content: "Trusted application rules" },
      { role: "user", content: "  Hello  " },
    ],
    max_output_tokens: 64,
    store: false,
    truncation: "disabled",
    stream: false,
  }]);
});

test("OpenAI context-limit errors are normalized without a same-model retry", async () => {
  const { configuration, requests } = fixture(Response.json({
    error: { code: "context_length_exceeded", message: "Fixture context limit" },
  }, { status: 400 }));
  assert.deepEqual(await runValidatedGateway({
    messages: [{ role: "user", content: "Hello" }],
  }, configuration), { ok: false, reason: "context_limit" });
  assert.equal(requests.length, 1);
});

test("the Router owns the single retry on OpenAI 503", async () => {
  const unavailable = () => Response.json({ error: { message: "Unavailable" } }, { status: 503 });
  const { configuration, requests } = fixture(unavailable(), unavailable());
  assert.deepEqual(await runValidatedGateway({
    messages: [{ role: "user", content: "Hello" }],
  }, configuration), { ok: false, reason: "unavailable" });
  assert.equal(requests.length, 2);
});

test("smoke diagnostics distinguish incomplete output from an API rejection", async () => {
  const input = { messages: [{ role: "user", content: "Hello" }] };
  const incomplete = fixture(Response.json({
    object: "response",
    status: "incomplete",
    incomplete_details: { reason: "max_output_tokens" },
    output: [],
  }));
  const rejected = fixture(Response.json({
    error: { code: "invalid_api_key", message: "Private provider error message" },
  }, { status: 401 }));

  assert.deepEqual(await runValidatedGateway(input, incomplete.configuration), { ok: false, reason: "provider_error" });
  assert.deepEqual(await runValidatedGateway(input, rejected.configuration), { ok: false, reason: "provider_error" });
  assert.deepEqual(incomplete.diagnostics, [{
    kind: "response_error", status: "incomplete", code: null, incompleteReason: "max_output_tokens",
  }]);
  assert.deepEqual(rejected.diagnostics, [{
    kind: "api_error", status: 401, code: "invalid_api_key",
  }]);
});
