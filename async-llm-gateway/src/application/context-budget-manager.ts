import type { Message } from "../domain/conversation.js";

export interface ContextBudget {
  maxInputTokens: number;
  reservedOutputTokens: number;
}

export interface ContextResult {
  messages: Message[];
  estimatedInputTokens: number;
  droppedMessages: number;
}

export class ContextBudgetExceeded extends Error {}

export function buildContext(
  messages: readonly Message[],
  budget: ContextBudget,
  estimateTokens: (message: Message) => number = (message) =>
    Math.ceil(message.content.length / 4),
): ContextResult {
  const limit = budget.maxInputTokens - budget.reservedOutputTokens;
  const currentRequest = messages.findLastIndex((message) => message.role === "user");
  const required = new Set<number>();
  const turns: number[][] = [];
  let turn: number[] = [];

  messages.forEach((message, index) => {
    if (message.role === "system" || message.role === "developer") {
      required.add(index);
    } else if (currentRequest >= 0 && index >= currentRequest) {
      required.add(index);
    } else {
      if (message.role === "user" && turn.length > 0) {
        turns.push(turn);
        turn = [];
      }
      turn.push(index);
    }
  });
  if (turn.length > 0) turns.push(turn);

  const costs = messages.map(estimateTokens);
  const cost = (indices: Iterable<number>) =>
    Array.from(indices).reduce((total, index) => total + costs[index]!, 0);

  const selected = new Set(required);
  let estimatedInputTokens = cost(selected);
  if (estimatedInputTokens > limit) {
    throw new ContextBudgetExceeded("Required context exceeds the input budget.");
  }

  let pending: number[] = [];
  for (const indices of turns.reverse()) {
    pending = [...indices, ...pending];
    const candidateCost = estimatedInputTokens + cost(pending);
    if (candidateCost > limit) break;

    const candidate = messages.filter((_, index) =>
      selected.has(index) || pending.includes(index),
    );
    // A tool exchange can span turn boundaries. Include the enclosing turns together.
    if (!hasCompleteToolExchanges(candidate)) continue;

    pending.forEach((index) => selected.add(index));
    estimatedInputTokens = candidateCost;
    pending = [];
  }

  const candidate = messages.filter((_, index) => selected.has(index));
  if (!hasCompleteToolExchanges(candidate)) {
    throw new Error("Selected context contains an incomplete or invalid tool exchange.");
  }

  return {
    messages: candidate,
    estimatedInputTokens,
    droppedMessages: messages.length - candidate.length,
  };
}

function hasCompleteToolExchanges(messages: readonly Message[]): boolean {
  const seen = new Set<string>();
  const outstanding = new Set<string>();
  for (const message of messages) {
    if (message.role === "assistant") {
      for (const id of message.toolCallIds ?? []) {
        if (seen.has(id)) return false;
        seen.add(id);
        outstanding.add(id);
      }
    }
    if (message.role === "tool" && !outstanding.delete(message.toolCallId)) {
      return false;
    }
  }
  return outstanding.size === 0;
}
