import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import { redisClient } from "../redis/client.js";

const TOKEN_KEY_PREFIX = "githubAccessToken:";
const TOKEN_TTL_SECONDS = 10 * 60;
const serverDirectory = resolve(dirname(fileURLToPath(import.meta.url)), "..");

async function createGitHubAppJwt() {
  const appId = process.env.GITHUB_APP_ID;
  const privateKeyPath = process.env.GITHUB_PRIVATE_KEY_PATH;

  if (!appId || !privateKeyPath) {
    throw new Error("GITHUB_APP_ID and GITHUB_PRIVATE_KEY_PATH must be configured");
  }

  const privateKey = await readFile(resolve(serverDirectory, privateKeyPath), "utf8");
  const now = Math.floor(Date.now() / 1000);

  return jwt.sign(
    { iat: now - 60, exp: now + 9 * 60, iss: appId },
    privateKey,
    { algorithm: "RS256" }
  );
}

/** Return this user's cached GitHub token or request and cache a new one. */
export async function getShortLivedAccessToken(userId) {
  if (!userId) {
    const error = new Error("Authentication required");
    error.status = 401;
    throw error;
  }

  const key = `${TOKEN_KEY_PREFIX}${userId}`;
  const cachedToken = await redisClient.get(key);

  if (cachedToken) {
    return cachedToken;
  }

  const user = await User.findById(userId).select("installationId githubConnected");
  if (!user || !user.githubConnected) {
    const error = new Error("GitHub account is not connected");
    error.status = 403;
    throw error;
  }

  if (!user.installationId) {
    const error = new Error("GitHub App installation is missing");
    error.status = 403;
    throw error;
  }

  const appJwt = await createGitHubAppJwt();

  const response = await fetch(
    `https://api.github.com/app/installations/${user.installationId}/access_tokens`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${appJwt}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    }
  );

  if (!response.ok) {
    throw new Error(`GitHub token request failed with status ${response.status}`);
  }

  const data = await response.json();
  if (!data.token) {
    throw new Error("GitHub returned no installation access token");
  }

  // Use the GitHub expiry when available, with a short safety margin.
  const secondsUntilExpiry = data.expires_at
    ? Math.floor((new Date(data.expires_at).getTime() - Date.now()) / 1000)
    : TOKEN_TTL_SECONDS;
  const ttl = Math.min(TOKEN_TTL_SECONDS, secondsUntilExpiry - 30);

  if (ttl > 0) {
    await redisClient.set(key, data.token, { EX: ttl });
  }

  return data.token;
}
