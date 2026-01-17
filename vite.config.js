// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [
    react({
      fastRefresh: false, // disables eval-like HMR behavior
    }),
  ],
  base: "./", // 🔥 critical: ensures correct asset paths on Vercel
  server: {
    port: 5173,
    strictPort: true,
    hmr: false, // disables hot reload eval in dev
    proxy: {
      "/api/stocks": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
      "/api/metals": {
        target: "http://localhost:3001",
        changeOrigin: true,
      },
    },
  },
  preview: {
    port: 4173,
    strictPort: true,
  },
  build: {
    outDir: "dist", // ensures Vercel sees the output
    sourcemap: false,
    target: "es2017",
    emptyOutDir: true,
  },
});
