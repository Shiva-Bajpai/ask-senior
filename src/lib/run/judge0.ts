// Server-side adapter for a Judge0-compatible code runner (self-hosted Judge0 CE, or a hosted one).
// Nothing leaves this server until JUDGE0_URL is set. Env:
//   JUDGE0_URL          base URL, e.g. https://judge0.example.com   (no trailing slash needed)
//   JUDGE0_AUTH_TOKEN   optional, sent as X-Auth-Token (self-hosted with authn)
//   JUDGE0_RAPIDAPI_KEY optional, for the RapidAPI-hosted Judge0 (also set JUDGE0_URL=https://judge0-ce.p.rapidapi.com)
//   JUDGE0_LANG_CPP / _JAVA / _PYTHON / _JAVASCRIPT   optional language-id overrides

export type RunLang = "cpp" | "java" | "python" | "javascript";

export type RunOutcome = {
  /** compile = the program never started; runtime = it crashed or timed out; ok = it ran to the end. */
  kind: "ok" | "compile" | "runtime";
  stdout: string;
  stderr: string;
  /** Human-readable status from the runner, e.g. "Time Limit Exceeded". */
  status: string;
  ms: number;
  memKb: number;
};

const DEFAULT_IDS: Record<RunLang, number> = { cpp: 105, java: 91, python: 100, javascript: 102 };

export const runnerConfigured = () => !!process.env.JUDGE0_URL;

const b64 = (t: string) => Buffer.from(t, "utf8").toString("base64");
const unb64 = (t: string | null | undefined) => (t ? Buffer.from(t, "base64").toString("utf8") : "");

function langId(lang: RunLang) {
  const env = Number(process.env[`JUDGE0_LANG_${lang.toUpperCase()}`]);
  return Number.isFinite(env) && env > 0 ? env : DEFAULT_IDS[lang];
}

export async function runWithJudge0(lang: RunLang, code: string, stdin: string): Promise<RunOutcome> {
  const base = (process.env.JUDGE0_URL ?? "").replace(/\/+$/, "");
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (process.env.JUDGE0_AUTH_TOKEN) headers["X-Auth-Token"] = process.env.JUDGE0_AUTH_TOKEN;
  if (process.env.JUDGE0_RAPIDAPI_KEY) {
    headers["X-RapidAPI-Key"] = process.env.JUDGE0_RAPIDAPI_KEY;
    headers["X-RapidAPI-Host"] = new URL(base).host;
  }

  const res = await fetch(`${base}/submissions?base64_encoded=true&wait=true`, {
    method: "POST",
    headers,
    body: JSON.stringify({ source_code: b64(code), language_id: langId(lang), stdin: b64(stdin), cpu_time_limit: 3, wall_time_limit: 10 }),
    signal: AbortSignal.timeout(20_000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`The code runner answered ${res.status}.`);
  const j = (await res.json()) as {
    stdout?: string | null;
    stderr?: string | null;
    compile_output?: string | null;
    message?: string | null;
    time?: string | null;
    memory?: number | null;
    status?: { id: number; description: string };
  };

  const id = j.status?.id ?? 13;
  const stderr = unb64(j.stderr) || unb64(j.message);
  const base_ = { stdout: unb64(j.stdout), status: j.status?.description ?? "Unknown", ms: Math.round(Number(j.time ?? 0) * 1000), memKb: j.memory ?? 0 };
  if (id === 6) return { ...base_, kind: "compile", stderr: unb64(j.compile_output) || stderr };
  if (id === 3 || id === 4) return { ...base_, kind: "ok", stderr };
  return { ...base_, kind: "runtime", stderr: stderr || base_.status };
}
