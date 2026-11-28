export type MessageRole = "system" | "developer" | "user" | "assistant" | "tool";

interface TextMessage {
  role: "system" | "developer" | "user";
  content: string;
}

interface AssistantMessage {
  role: "assistant";
  content: string;
  toolCallIds?: readonly string[];
}

interface ToolMessage {
  role: "tool";
  content: string;
  toolCallId: string;
}

export type Message = TextMessage | AssistantMessage | ToolMessage;

export interface Conversation {
  id: string;
  messages: Message[];
}
