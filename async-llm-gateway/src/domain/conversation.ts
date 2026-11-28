// src/domain/conversation.ts

export type MessageRole = "system" | "developer" | "user" | "assistant";

export interface Message {
  role: MessageRole;
  content: string;
}

export interface Conversation {
  id: string;
  messages: Message[];
}
