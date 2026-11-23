import "dotenv/config";
import OpenAI from "openai";

console.log("Script avviato. Directory corrente:", process.cwd());

const model = process.env.LLM_MODEL;
const apiKey = process.env.OPENAI_API_KEY;

if (!model) throw new Error("LLM_MODEL non trovata nel .env");
if (!apiKey) throw new Error("OPENAI_API_KEY non trovata nel .env");

async function main() {
  const client = new OpenAI({ apiKey });
  const prompt = "Explain what an API is in two sentences.";

  console.log("Invio richiesta al modello:", model);
  const response = await client.responses.create({
    model,
    input: prompt,
    max_output_tokens: 150,
  });

  console.log("Risposta:", response.output_text);
}

main().catch((error) => {
  console.error("Errore durante la richiesta:", error);
  process.exitCode = 1;
});
