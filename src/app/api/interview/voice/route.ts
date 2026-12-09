export const maxDuration = 30;

// Sen's voice, through Cartesia. The key stays on the server (CARTESIA_API_KEY in .env.local).
// Optional: CARTESIA_VOICE_ID (Sen) and CARTESIA_INTERVIEWER_VOICE_ID (Dev) pick other voices from the Cartesia library.
const API = "https://api.cartesia.ai/tts/bytes";
const VERSION = "2025-04-16";
const MODEL = "sonic-latest";
// Two voices: Sen the coach (Sarah) and Dev the interviewer (Zander, a composed male voice).
const VOICES = {
  sen: process.env.CARTESIA_VOICE_ID || "694f9389-aac1-45b6-b726-9d9369183238",
  dev: process.env.CARTESIA_INTERVIEWER_VOICE_ID || "aa2cafe9-97ba-4052-ac3c-875000f95212",
} as const;
const MAX_CHARS = 700;

// Best-effort limiter (per server instance). Put auth in front of this route before launch.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 120;
}

/** Is a voice connected? The room asks once and falls back to the browser voice if not. */
export function GET() {
  return Response.json({ enabled: !!process.env.CARTESIA_API_KEY });
}

export async function POST(req: Request) {
  const key = process.env.CARTESIA_API_KEY;
  if (!key) return Response.json({ error: "No voice is connected." }, { status: 501 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (limited(ip)) return Response.json({ error: "Slow down a little." }, { status: 429 });

  let text = "";
  let who: keyof typeof VOICES = "sen";
  let whisper = false;
  try {
    const body = (await req.json()) as { text?: unknown; who?: unknown; whisper?: unknown };
    text = typeof body.text === "string" ? body.text.trim() : "";
    who = body.who === "dev" ? "dev" : "sen";
    whisper = body.whisper === true;
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }
  if (!text) return Response.json({ error: "Nothing to say." }, { status: 400 });
  if (text.length > MAX_CHARS) text = text.slice(0, MAX_CHARS);

  const res = await fetch(API, {
    method: "POST",
    headers: { "X-API-Key": key, "Cartesia-Version": VERSION, "Content-Type": "application/json" },
    body: JSON.stringify({
      model_id: MODEL,
      transcript: text,
      voice: { mode: "id", id: VOICES[who] },
      output_format: { container: "mp3", bit_rate: 128000, sample_rate: 44100 },
      language: "en",
      // A whisper is slower and much quieter.
      ...(whisper ? { generation_config: { speed: 0.88, volume: 0.6 } } : {}),
    }),
  }).catch(() => null);

  if (!res || !res.ok || !res.body) return Response.json({ error: "The voice is unavailable right now." }, { status: 502 });
  return new Response(res.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
}
