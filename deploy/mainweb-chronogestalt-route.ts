import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";
const prefix = "/chronogestalt";
const headers = ["content-type", "cache-control", "content-security-policy", "x-content-type-options", "x-robots-tag", "referrer-policy"];
const assets = new Set("ui/style.css ui/app.mjs ui/run.mjs ui/game-model.mjs ui/scene.mjs engine/task-worker.mjs engine/feedback-worker.mjs engine/task.mjs engine/feedback.mjs engine/protocol.mjs engine/strategies.mjs engine/random.mjs experiments/registry.mjs experiments/experience.mjs experiments/session.mjs inspector/app.mjs inspector/style.css inspector/design.mjs inspector/diagnostics.mjs inspector/manifest.json inspector/strategies.json inspector/traces.json api/health api/protocol".split(" "));
function error(status: number) { return Response.json({error: status === 403 ? "demo_only" : status === 404 ? "not_found" : "preview_unavailable"}, {status, headers: {"cache-control":"no-store", "x-robots-tag":"noindex, nofollow"}}); }
export async function GET(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path !== prefix && !path.startsWith(prefix + "/")) return error(404);
  const suffix = path.slice(prefix.length).replace(/^\//, "");
  if (!["", "inspector", "inspector/"].includes(suffix) && !assets.has(suffix)) return error(404);
  try {
    const response = await fetch("http://127.0.0.1:8765" + path, {cache:"no-store", redirect:"manual", signal:AbortSignal.timeout(10000)});
    const safeHeaders = new Headers();
    for (const key of headers) { const value = response.headers.get(key); if (value) safeHeaders.set(key,value); }
    return new Response(response.body,{status:response.status,headers:safeHeaders});
  } catch { return error(502); }
}
export function POST() { return error(403); }
export const PUT = POST;
export const PATCH = POST;
export const DELETE = POST;
export const OPTIONS = POST;
export const HEAD = POST;
