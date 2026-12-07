import { z } from "zod";


const contextSchema = z.object({
  answer: z
    .string()
    .describe("A concise answer to the user's question, based only on the repository information. Say when the information is insufficient."),
  purpose: z
    .string()
    .describe("What the project is and who it is for. Write 'unknown' if the data doesn't say."),
  techStack: z
    .string()
    .describe("Languages, frameworks and tools found in the data."),
  architecture: z
    .string()
    .describe("Main folders and what each one does."),
  howToRun: z
    .string()
    .describe("Setup and run steps. Write 'unknown' if not found."),
  goals: z
    .string()
    .describe("Planned work visible in issues or the README."),
});

export default contextSchema;
