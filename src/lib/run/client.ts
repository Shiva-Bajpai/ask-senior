// Browser side of the code runner: ask the server whether a real runner is connected, then run code on it.

export type RemoteRun = { kind: "ok" | "compile" | "runtime"; stdout: string; stderr: string; status: string; ms: number; memKb: number };

let enabled: Promise<boolean> | null = null;

export function runnerEnabled(): Promise<boolean> {
  enabled ??= fetch("/api/run", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : { enabled: false }))
    .then((j: { enabled?: boolean }) => !!j.enabled)
    .catch(() => false);
  return enabled;
}

export async function runRemote(lang: string, code: string, stdin: string): Promise<RemoteRun> {
  const res = await fetch("/api/run", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lang, code, stdin }) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((j as { error?: string }).error ?? "The code runner didn't answer.");
  return j as RemoteRun;
}
