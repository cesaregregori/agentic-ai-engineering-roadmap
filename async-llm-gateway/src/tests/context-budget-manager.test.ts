import assert from "node:assert/strict";
import { test } from "node:test";
import type { Message } from "../domain/conversation.js";
import { buildContext } from "../application/context-budget-manager.js";
import {
  runGateway,
  type ModelTarget,
  type ProviderResult,
} from "../application/gateway.js";

const messages = [
  { role: "system", content: "rules" },
  { role: "developer", content: "instructions" },
  { role: "user", content: "old" },
  { role: "assistant", content: "call", toolCallIds: ["lookup"] },
  { role: "tool", content: "result", toolCallId: "lookup" },
  { role: "user", content: "recent" },
  { role: "assistant", content: "answer" },
  { role: "user", content: "current" },
] satisfies Message[];

function scripted(id: string, inputBudget: number, ...results: ProviderResult[]) {
  const prepared: string[] = [];
  const dispatched: string[] = [];
  const target: ModelTarget = {
    id,
    capabilities: {
      inputBudget,
      supportedCapabilities: ["structured_output"],
      countTokens: (input) => input.split("|").length,
    },
    adapter: {
      prepare(candidate, countTokens) {
        const payload = ["provider-framing", ...candidate.map((message) => message.content)].join("|");
        prepared.push(payload);
        return { payload, estimatedInputTokens: countTokens(payload) };
      },
      async dispatch(payload) {
        dispatched.push(payload);
        const result = results.shift();
        assert.ok(result, "Unexpected dispatch");
        return result;
      },
    },
  };
  return { target, prepared, dispatched };
}

test("recent selects complete turns chronologically and counts mandatory messages once", () => {
  const result = buildContext(messages, { maxInputTokens: 5, reservedOutputTokens: 0 }, () => 1);
  assert.deepEqual(result.messages, [messages[0], messages[1], ...messages.slice(5)]);
  assert.equal(result.estimatedInputTokens, 5);
  assert.equal(result.droppedMessages, 3);
});

test("an orphan tool result in required context blocks dispatch", async () => {
  const primary = scripted("primary", 10);
  assert.deepEqual(await runGateway({ messages: [
    { role: "user", content: "current" },
    { role: "tool", content: "orphan", toolCallId: "missing" },
  ] }, [primary.target], 1), { ok: false, reason: "invalid_context" });
  assert.equal(primary.dispatched.length, 0);
});

test("default policy survives fallback and the larger budget restores original history", async () => {
  const primary = scripted("primary", 6, { ok: false, reason: "context_limit" });
  const fallback = scripted("fallback", 9, { ok: true, content: "done" });
  const result = await runGateway({ messages }, [primary.target, fallback.target], 2);
  assert.deepEqual(result, { ok: true, content: "done", metadata: { policy: "recent" } });
  assert.deepEqual(primary.dispatched, ["provider-framing|rules|instructions|recent|answer|current"]);
  assert.deepEqual(fallback.dispatched, ["provider-framing|rules|instructions|old|call|result|recent|answer|current"]);
});

test("unknown policy and incompatible primary terminate before provider dispatch", async () => {
  const primary = scripted("primary", 9);
  const fallback = scripted("fallback", 9);
  const targets = [primary.target, fallback.target];
  assert.deepEqual(await runGateway({ messages, context: { policy: "summary" } }, targets, 2),
    { ok: false, reason: "unsupported_policy" });
  assert.deepEqual(await runGateway({ messages, requiredCapabilities: ["images"] }, targets, 2),
    { ok: false, reason: "incompatible_primary" });
  assert.equal(primary.prepared.length + fallback.prepared.length, 0);
});

test("provider framing triggers one rebuild before dispatch", async () => {
  const primary = scripted("primary", 5, { ok: true, content: "done" });
  await runGateway({ messages }, [primary.target], 1);
  assert.deepEqual(primary.prepared, [
    "provider-framing|rules|instructions|recent|answer|current",
    "provider-framing|rules|instructions|current",
  ]);
  assert.deepEqual(primary.dispatched, [primary.prepared[1]]);
});

test("unresolvable primary budget blocks both primary and fallback calls", async () => {
  const primary = scripted("primary", 3);
  const fallback = scripted("fallback", 9);
  assert.deepEqual(await runGateway({ messages }, [primary.target, fallback.target], 2),
    { ok: false, reason: "local_budget" });
  assert.equal(primary.prepared.length, 1);
  assert.equal(primary.dispatched.length + fallback.dispatched.length, 0);
});

test("503 retry uses a separate allowance from fallback", async () => {
  const primary = scripted("primary", 9, { ok: false, reason: "unavailable" }, { ok: false, reason: "unavailable" });
  const fallback = scripted("fallback", 9, { ok: true, content: "done" });
  assert.equal((await runGateway({ messages }, [primary.target, fallback.target], 2)).ok, true);
  assert.equal(primary.dispatched.length, 2);
  assert.equal(fallback.dispatched.length, 1);
});

test("unknown provider 400 terminates without fallback", async () => {
  const primary = scripted("primary", 9, { ok: false, reason: "unknown_bad_request" });
  const fallback = scripted("fallback", 9);
  assert.deepEqual(await runGateway({ messages }, [primary.target, fallback.target], 2),
    { ok: false, reason: "unknown_bad_request" });
  assert.equal(primary.dispatched.length, 1);
  assert.equal(fallback.prepared.length, 0);
});

test("known incompatible fallback is skipped and a route cycle stops traversal", async () => {
  const primary = scripted("primary", 9, { ok: false, reason: "unsupported_capability" });
  const incompatible = scripted("incompatible", 9);
  incompatible.target.capabilities.supportedCapabilities = [];
  const later = scripted("later", 9);

  assert.deepEqual(await runGateway(
    { messages, requiredCapabilities: ["structured_output"] },
    [primary.target, incompatible.target, primary.target, later.target],
    4,
  ), { ok: false, reason: "unsupported_capability" });
  assert.equal(primary.dispatched.length, 1);
  assert.equal(incompatible.prepared.length + later.prepared.length, 0);
});

test("routing limit blocks a second model after the primary retry", async () => {
  const primary = scripted("primary", 9, { ok: false, reason: "unavailable" }, { ok: false, reason: "unavailable" });
  const fallback = scripted("fallback", 9);

  assert.deepEqual(await runGateway({ messages }, [primary.target, fallback.target], 1),
    { ok: false, reason: "unavailable" });
  assert.equal(primary.dispatched.length, 2);
  assert.equal(fallback.prepared.length, 0);
});
