import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: "next-app",
  base: "/mashal-portfolio/",
  plugins: [react()],
  publicDir: false,
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    sourcemap: false,
    target: "es2022",
    rollupOptions: {
      output: {
        manualChunks: {
          "three-core": ["three", "@react-three/fiber"],
          "three-extras": ["@react-three/drei"],
          "motion": ["gsap"],
        },
      },
    },
  },
});
