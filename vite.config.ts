import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Use Vercel's Build Output API explicitly. Relying on local auto-detection
  // can produce the generic node-server output and leave Vercel with no route.
  plugins: [
    tanstackStart(),
    nitro({
      preset: "vercel",
      vercel: { functions: { runtime: "nodejs22.x" } },
    }),
    react(),
    tailwindcss(),
  ],

  resolve: {
    tsconfigPaths: true,
    alias: {
      "@": "/src",
    },
  },

  server: {
    port: 3000,
    host: true,
  },

  build: {
    target: "esnext",
    minify: "esbuild",
    sourcemap: false,
  },
});
