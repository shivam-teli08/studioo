import {Ollama} from "@langchain/ollama";

const llm = new Ollama({
    model: process.env.OLLAMA_MODEL,
    tempreture : 0.9, // Because we want to generate more creative responses
    maxretries:2
})

export default llm;
