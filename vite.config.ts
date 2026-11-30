import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: [
      // Use the app's own animated loaders for lucide's <Loader2 /> spinner
      { find: /^lucide-react$/, replacement: path.resolve(__dirname, "./src/lib/lucide-shim.ts") },
      { find: "@", replacement: path.resolve(__dirname, "./src") },
    ],
  },
}));
