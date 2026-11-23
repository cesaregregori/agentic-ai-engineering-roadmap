import { getEncoding } from "js-tiktoken";

const encoder = getEncoding("cl100k_base");

const samples = [
  "Hello world!",
  "Ciao, come stai?",
  "antidisestablishmentarianism",
  "console.log('Hello world');",
  "👋 🌍 🚀",
];

for (const sample of samples) {
  const tokens = encoder.encode(sample);
  console.log({
    sample,
    characters: sample.length,
    words: sample.split(/\s+/).length,
    tokenCount: tokens.length,
    tokens,
  });
  console.table(
    tokens.map((id) => ({
      id,
      decoded: encoder.decode([id]),
    })),
  );

  console.log("Reconstructed:", encoder.decode(tokens));
}
