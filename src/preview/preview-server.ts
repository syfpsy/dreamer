/**
 * HTTP API for the browser preview: same Mind/Memory + Shell scene as `npm run demo`.
 * Run: npm run preview:api   (default http://127.0.0.1:8787)
 */
import http from "node:http";
import { fileURLToPath } from "node:url";
import { handlePreviewRequest } from "./preview-http.js";

const PORT = Number(process.env.PREVIEW_PORT ?? 8787);
const HOST = process.env.PREVIEW_HOST ?? "127.0.0.1";

const server = http.createServer((req, res) => {
  void handlePreviewRequest(req, res);
});

server.listen(PORT, HOST, () => {
  const here = fileURLToPath(new URL(import.meta.url));
  console.error(`[dreamer] preview API listening http://${HOST}:${PORT} (loaded from ${here})`);
});
