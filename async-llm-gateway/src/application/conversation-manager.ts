import type { Message } from "../domain/conversation.ts";

export class ConversationManager {
  private messages: Message[] = [];

  constructor(private readonly developerInstructions: string) {}

  addUserMessage(content: string): void {
    this.messages.push({
      role: "user",
      content,
    });
  }

  addAssistantMessage(content: string): void {
    this.messages.push({
      role: "assistant",
      content,
    });
  }

  getContext(): Message[] {
    return [
      {
        role: "developer",
        content: this.developerInstructions,
      },
      ...this.messages,
    ];
  }

  getHistory(): Message[] {
    return [...this.messages];
  }
}
