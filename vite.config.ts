import blog from "./blog.mjs";
import path from "path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");

  return {
    server: {
      port: Number(process.env.PORT) || 3000,
      host: "0.0.0.0",
    },

    plugins: [react(), tailwindcss(), blog()],

    resolve: {
      alias: {
        "@": path.resolve(__dirname, "."),
      },
    },

    publicDir: "public",

    build: {
      outDir: "dist",
      emptyOutDir: true,
    },

    base: "/",
  };
});
