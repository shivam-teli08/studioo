import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/auth": { target: "http://localhost:5001", changeOrigin: true },
      "/health": { target: "http://localhost:5001", changeOrigin: true },
      "/projects": { target: "http://localhost:5001", changeOrigin: true },
      "/project-management": { target: "http://localhost:5001", changeOrigin: true },
    },
  },
});
