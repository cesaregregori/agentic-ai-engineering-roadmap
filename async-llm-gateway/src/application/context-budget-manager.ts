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

export function buildContext(
  messages: Message[],
  budget: ContextBudget,
): ContextResult {
  //mantenere sempre le istruzioni dello sviluppatore e l'ultimo messaggio user
  const developerMessage = messages.find((m) => m.role === "developer");
  const lastUserMessage = [...messages]
    .reverse()
    .find((m) => m.role === "user");

  //aggiungio i messaggi fino a raggiungere il budget
  const contextMessages: Message[] = [];
  let estimatedInputTokens = 0;
  let droppedMessages = 0;

  messages.forEach((message) => {
    const messageTokens = estimateTokens(message.content);
    if (
      estimatedInputTokens + messageTokens + budget.reservedOutputTokens <=
      budget.maxInputTokens
    ) {
      contextMessages.push(message);
      estimatedInputTokens += messageTokens;
    } else {
      droppedMessages++;
    }
  });

  //aggiungo le istruzioni dello sviluppatore e l'ultimo messaggio user
  if (developerMessage) {
    contextMessages.push(developerMessage);
  }
  if (lastUserMessage) {
    contextMessages.push(lastUserMessage);
  }
  //lancia un errore se neppure i messaggi obbligatori rientrano nel budget
  if (
    estimatedInputTokens +
      estimateTokens(developerMessage?.content || "") +
      estimateTokens(lastUserMessage?.content || "") +
      budget.reservedOutputTokens >
    budget.maxInputTokens
  ) {
    throw new Error(
      "Il contesto obbligatorio (istruzioni sviluppatore e ultimo messaggio utente) supera il budget di token disponibile.",
    );
  }

  return {
    messages: contextMessages,
    estimatedInputTokens,
    droppedMessages,
  };

  //ritorno il contesto costruito, il numero stimato di token e il numero di messaggi scartati
  function estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
  }
}
