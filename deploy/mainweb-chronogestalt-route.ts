import { NextRequest } from "next/server";

export const dynamic = "force-dynamic";
const prefix = "/chronogestalt";
const headers = ["content-type", "cache-control", "content-security-policy", "x-content-type-options", "x-robots-tag", "referrer-policy"];
const assets = new Set("ui/style.css ui/app.mjs ui/run.mjs ui/game-model.mjs ui/scene.mjs engine/task-worker.mjs engine/feedback-worker.mjs engine/task.mjs engine/feedback.mjs engine/protocol.mjs engine/strategies.mjs engine/random.mjs experiments/registry.mjs experiments/experience.mjs experiments/session.mjs api/health api/protocol".split(" "));
for (const asset of "ui/style.css ui/app.mjs ui/run.mjs ui/game-model.mjs ui/scene.mjs engine/protocol.mjs engine/random.mjs engine/strategies.mjs engine/task.mjs engine/task-worker.mjs engine/feedback.mjs engine/feedback-worker.mjs experiments/registry.mjs experiments/experience.mjs experiments/session.mjs candidate/game-v4.mjs candidate/run-v4.mjs candidate/board.mjs candidate/board.css candidate/preview.css candidate/random-state.mjs candidate/random-v3.mjs candidate/random-v4.mjs candidate/random.mjs candidate/strategies.mjs candidate/activity.mjs candidate/feedback.mjs candidate/feedback-worker-v4.mjs candidate/task-worker-v4-core.mjs candidate/task-worker-v4.mjs candidate/gap-task-worker-v4.mjs candidate/presentation-v2.mjs candidate/log-templates-v2.mjs candidate/registry.mjs candidate/registry-v2.mjs candidate/extra-registry.mjs candidate/preview-registry.mjs candidate/report.mjs candidate/report-contrasts.mjs".split(" ")) assets.add(`preview-072/${asset}`);
for (const asset of [...assets]) if (asset.startsWith("preview-072/")) assets.add(asset.replace("preview-072/", "preview-072-2/"));
for (const asset of ["ready-feedback-worker.mjs", "ready-task-worker.mjs", "ready-gap-task-worker.mjs"]) assets.add(`preview-072-2/candidate/${asset}`);
for (const asset of [...assets]) if (asset.startsWith("preview-072-2/")) assets.add(asset.replace("preview-072-2/", "preview-072-3/"));
for (const asset of ["candidate/timed-feedback-worker.mjs", "ui/timing-diagnostics.mjs", "ui/timing-health.mjs", "ui/timing-health-worker.mjs", "ui/timing-health.css"]) assets.add(`preview-072-3/${asset}`);
for (const asset of [...assets]) if (asset.startsWith("preview-072-3/")) assets.add(asset.replace("preview-072-3/", "preview-073/"));
for (const asset of ["ui/character-report.mjs", "ui/character-report.css", "report/content/profiles.json", "report/images/flow.webp", "report/images/momentum.webp", "report/images/activity.webp", "report/images/rhythm.webp", "report/images/clarity.webp", "report/images/signal.webp", "report/images/minimal.webp", "report/images/harmony.webp", "report/images/mixed.webp", "report/images/insufficient.webp"]) assets.add(`preview-073/${asset}`);
for (const asset of [...assets]) if (asset.startsWith("preview-073/")) assets.add(asset.replace("preview-073/", "preview-073-2/"));
for (const asset of [...assets]) if (asset.startsWith("preview-073-2/")) assets.add(asset.replace("preview-073-2/", "preview-073-3/"));
for (const asset of ["ui/hyatin-tokens.css", "ui/hyatin-public.css", "ui/public-ui.mjs", "ui/theme-init.js", "ui/fonts/geist-cyrillic-ext.woff2", "ui/fonts/geist-cyrillic.woff2", "ui/fonts/geist-vietnamese.woff2", "ui/fonts/geist-latin-ext.woff2", "ui/fonts/geist-latin.woff2", "ui/fonts/geist-mono-cyrillic-ext.woff2", "ui/fonts/geist-mono-cyrillic.woff2", "ui/fonts/geist-mono-symbols.woff2", "ui/fonts/geist-mono-vietnamese.woff2", "ui/fonts/geist-mono-latin-ext.woff2", "ui/fonts/geist-mono-latin.woff2"]) assets.add(`preview-073-3/${asset}`);
for (const asset of [...assets]) if (asset.startsWith("preview-073-3/")) assets.add(asset.replace("preview-073-3/", "preview-073-4/"));
for (const asset of [...assets]) if (asset.startsWith("preview-073-4/")) assets.add(asset.replace("preview-073-4/", "preview-073-5/"));
for (const asset of [...assets]) if (asset.startsWith("preview-073-5/")) assets.add(asset.replace("preview-073-5/", "preview-073-6/"));
assets.add("preview-073-6/ui/share-poster.mjs");
for (const language of ["chposters", "enposters"]) {
  for (const role of ["ACTIVITY", "CLARITY", "FLOW", "HARMONY", "INSUFFICIENT", "MINIMAL", "MIXED", "MOMENTUM", "RHYTHM", "SIGNAL"]) {
    assets.add(`preview-073-6/report/posters/${language}/ChronoGestalt_${role}.png`);
  }
}
function error(status: number) { return Response.json({error: status === 403 ? "demo_only" : status === 404 ? "not_found" : "preview_unavailable"}, {status, headers: {"cache-control":"no-store", "x-robots-tag":"noindex, nofollow"}}); }
export async function GET(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (path !== prefix && !path.startsWith(prefix + "/")) return error(404);
  const suffix = path.slice(prefix.length).replace(/^\//, "");
  if (![""].includes(suffix) && !assets.has(suffix)) return error(404);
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
