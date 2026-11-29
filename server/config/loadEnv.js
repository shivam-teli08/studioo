import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const serverDirectory = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const envFile = [".env", ".ENV"]
  .map((name) => resolve(serverDirectory, name))
  .find((path) => existsSync(path));

if (envFile) {
  dotenv.config({ path: envFile });
}
