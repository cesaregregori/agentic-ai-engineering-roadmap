import { ConversationManager } from "../src/application/conversation-manager.js";

// Create a conversation with developer instructions
const conversation = new ConversationManager(
  "You are a helpful software engineering assistant.",
);

// First user message
conversation.addUserMessage("My name is Marco. I am a frontend engineer.");

// Simulated LLM response
conversation.addAssistantMessage("Nice to meet you, Marco!");

// Second user message
conversation.addUserMessage("What is my profession?");

// Print the complete context
console.log("=== Conversation Context ===");
console.log(JSON.stringify(conversation.getContext(), null, 2));

// Print conversation history without developer instructions
console.log("\n=== Conversation History ===");
console.log(JSON.stringify(conversation.getHistory(), null, 2));
