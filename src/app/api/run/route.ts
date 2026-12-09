import { runnerConfigured, runWithJudge0, type RunLang } from "@/lib/run/judge0";

export const maxDuration = 30;

const LANGS: RunLang[] = ["cpp", "java", "python", "javascript"];
const MAX_CODE = 20_000;
const MAX_STDIN = 10_000;

// Best-effort limiter (per server instance). The real guard against abuse is putting auth in front of this route.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 40;
}

/** Is a real runner connected? The playground asks this once, and falls back to the simulated run if not. */
export function GET() {
  return Response.json({ enabled: runnerConfigured() });
}

export async function POST(req: Request) {
  if (!runnerConfigured()) return Response.json({ error: "No code runner is connected." }, { status: 501 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (limited(ip)) return Response.json({ error: "Slow down a little. Try again in a minute." }, { status: 429 });

  let body: { lang?: string; code?: string; stdin?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }
  const { lang, code, stdin = "" } = body;
  if (!lang || !LANGS.includes(lang as RunLang) || typeof code !== "string" || typeof stdin !== "string") return Response.json({ error: "Unsupported language or missing code." }, { status: 400 });
  if (code.length > MAX_CODE || stdin.length > MAX_STDIN) return Response.json({ error: "That's too much code or input for one run." }, { status: 413 });

  try {
    return Response.json(await runWithJudge0(lang as RunLang, code, stdin));
  } catch (e) {
    return Response.json({ error: e instanceof Error ? e.message : "The code runner didn't answer." }, { status: 502 });
  }
}
