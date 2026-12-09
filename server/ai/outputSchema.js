import { z } from "zod";


const contextSchema = z.object({
  answer: z
    .string()
    .describe("A concise answer to the user's question, based only on the repository information. Say when the information is insufficient."),
  purpose: z
    .string().min(80)
    .describe("Describe for whom this repository is intended and what it does even if the information is not explicitly stated in the repository. Try to make some asssumptions out here ad assusme that the user is a developer looking for information about the project.and try to describe the purpoise in brief way "),
  techStack: z
    .string()
    .describe("Languages, frameworks and tools found in the data."),
  architecture: z
    .string().min(1000)
    .describe("Main folders and what each one does."),
  howToRun: z
    .string().min(100)
    .describe("Write how to run the project steps by analyzing project tech-stack basically just rough idea "),
  goals: z
    .string()
    .describe("Planned work visible in issues or the README."),
});

export default contextSchema;
