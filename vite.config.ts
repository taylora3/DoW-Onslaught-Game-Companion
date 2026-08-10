import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig({
  root: "web",
  plugins: [react(), viteSingleFile()],
  build: {
    outDir: "../dist-vite",
    emptyOutDir: true,
    sourcemap: false,
    target: "es2020"
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./web/src/test-setup.ts"
  }
});
