// Use Vite's same-origin proxy by default during local development. Set
// VITE_API_URL when the frontend and API are deployed on separate origins.
const API_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

export async function api(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error || payload.message || "Something went wrong. Please try again.");
    error.status = response.status;
    throw error;
  }
  return payload;
}

export const API_URL_BASE = API_URL;
