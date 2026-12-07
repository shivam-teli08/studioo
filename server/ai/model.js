import { ChatOllama } from "@langchain/ollama";
import outputSchema from "./outputSchema.js";

const chatOllama = new ChatOllama({
  model: process.env.OLLAMA_MODEL,
  temperature: 0.2,
  maxRetries: 2,
});

const llm = chatOllama.withStructuredOutput(outputSchema);

export default llm;
