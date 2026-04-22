import type { VercelRequest, VercelResponse } from "@vercel/node";
import { handlePreviewRequest } from "../src/preview/preview-http.js";

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  await handlePreviewRequest(req, res);
}
