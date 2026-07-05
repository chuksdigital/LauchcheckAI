import { defineConfig } from "vite";
import type { Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { scanUrl } from "./src/server/scanner";

/**
 * Serves the same /api/scan endpoint locally that Vercel serves in production,
 * so `npm run dev` gives a fully working scanner with no extra tooling.
 */
function scanApiDevPlugin(): Plugin {
  return {
    name: "launchcheck-scan-api",
    configureServer(server) {
      server.middlewares.use("/api/scan", async (req, res) => {
        try {
          const url = new URL(req.url ?? "", "http://localhost");
          const target = url.searchParams.get("url");
          res.setHeader("Content-Type", "application/json");
          res.setHeader("Cache-Control", "no-store");
          if (!target) {
            res.statusCode = 400;
            res.end(JSON.stringify({ ok: false, error: "Missing ?url parameter." }));
            return;
          }
          const result = await scanUrl(target);
          res.statusCode = 200;
          res.end(JSON.stringify(result));
        } catch (e) {
          res.statusCode = 200;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ ok: false, error: e instanceof Error ? e.message : "Scan failed." }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), scanApiDevPlugin()],
  server: { port: 5173 },
});
