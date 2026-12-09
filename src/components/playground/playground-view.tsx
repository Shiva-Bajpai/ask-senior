"use client";

import {
  Add01Icon,
  AlertCircleIcon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  CommandLineIcon,
  Copy01Icon,
  CpuIcon,
  Delete02Icon,
  FileCodeIcon,
  Loading03Icon,
  MinusSignCircleIcon,
  PlayIcon,
  RefreshIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon, Kbd, menuItem, popoverPanel, SenMark } from "../ui";
import { useShell } from "../shell/shell-context";
import { CodeEditor } from "./code-editor";
import { takeSeed } from "@/lib/learn2/playground-seed";
import { runRemote, runnerEnabled, type RemoteRun } from "@/lib/run/client";
import { LANG_BY_ID, LANGS, type Lang, type LangId, type TestCase } from "./templates";

type CaseState = "pass" | "fail" | "ran" | "skipped" | "idle";
type CaseResult = TestCase & { actual: string; state: CaseState; ms: number; custom?: boolean };

type Result =
  | { kind: "ok"; out: string; ms: number; mem: string; cases: CaseResult[] }
  | { kind: "error"; title: string; detail: string; line: number; cases: CaseResult[] };

type Status = "idle" | "running" | Result["kind"];

function tweak(s: string) {
  const t = s.trimEnd();
  const last = t.slice(-1);
  return /\d/.test(last) ? t.slice(0, -1) + ((Number(last) + 1) % 10) : t + "?";
}

function errorLine(text: string) {
  const m = text.match(/:(\d+)(?::\d+)?[:,\s]/) ?? text.match(/line (\d+)/i);
  return m ? Number(m[1]) : 1;
}

/** The real thing: run your code on the code runner, once for your input and once per test case. */
async function evaluateRemote(lang: Lang, code: string, templateId: string, custom: TestCase[], stdin: string): Promise<Result> {
  const tmpl = lang.templates.find((x) => x.id === templateId) ?? lang.templates[0];
  const all = [...tmpl.cases.map((c) => ({ ...c, custom: false })), ...custom.map((c) => ({ ...c, custom: true }))];
  const [main, ...runs] = await Promise.all([runRemote(lang.id, code, stdin), ...all.map((c) => runRemote(lang.id, code, c.input))]);

  if (main.kind === "compile") {
    return {
      kind: "error",
      title: lang.id === "python" || lang.id === "javascript" ? "SyntaxError" : "Compilation failed",
      detail: main.stderr || "Your code didn't compile.",
      line: errorLine(main.stderr),
      cases: all.map((c) => ({ ...c, actual: "", state: "skipped" as const, ms: 0 })),
    };
  }
  if (main.kind === "runtime") {
    return { kind: "error", title: main.status, detail: main.stderr || main.status, line: errorLine(main.stderr), cases: all.map((c, i) => ({ ...c, actual: (runs[i] as RemoteRun).stdout, state: "skipped" as const, ms: (runs[i] as RemoteRun).ms })) };
  }
  const cases: CaseResult[] = all.map((c, i) => {
    const r = runs[i];
    const actual = r.kind === "ok" ? r.stdout : r.stderr || r.status;
    const wants = c.expected.trim();
    const state: CaseState = r.kind !== "ok" ? "fail" : !wants ? "ran" : actual.trim() === wants ? "pass" : "fail";
    return { ...c, actual, state, ms: r.ms };
  });
  return { kind: "ok", out: main.stdout || "(no output)", ms: main.ms, mem: (main.memKb / 1024).toFixed(1), cases };
}

function evaluate(lang: Lang, code: string, templateId: string, custom: TestCase[]): Result {
  const tmpl = lang.templates.find((x) => x.id === templateId) ?? lang.templates[0];
  const all = [...tmpl.cases.map((c) => ({ ...c, custom: false })), ...custom.map((c) => ({ ...c, custom: true }))];

  const stack: string[] = [];
  const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  const lines = code.split("\n");
  let bad: { ch: string; line: number } | null = null;
  lines.forEach((ln, i) => {
    const clean = ln.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, "").replace(/(\/\/|#).*$/, "");
    for (const ch of clean) {
      if ("([{".includes(ch)) stack.push(ch + i);
      else if (pairs[ch]) {
        const top = stack.pop();
        if (!top || top[0] !== pairs[ch]) bad = bad ?? { ch, line: i + 1 };
      }
    }
  });
  const open = stack.pop();
  if (bad || open) {
    const line = bad ? (bad as { line: number }).line : Number(open!.slice(1)) + 1;
    const ch = bad ? (bad as { ch: string }).ch : open![0];
    const f = lang.file;
    const detail =
      lang.id === "python"
        ? `File "${f}", line ${line}\n    ${lines[line - 1]?.trim() ?? ""}\nSyntaxError: '${ch}' was never closed`
        : lang.id === "javascript"
          ? `${f}:${line}\n${lines[line - 1] ?? ""}\n\nSyntaxError: Unexpected token '${ch}'`
          : `${f}:${line}:1: error: expected '${ch === "(" ? ")" : ch === "[" ? "]" : "}"}' before end of input`;
    return {
      kind: "error",
      title: lang.id === "python" || lang.id === "javascript" ? "SyntaxError" : "Compilation failed",
      detail,
      line,
      cases: all.map((c) => ({ ...c, actual: "", state: "skipped" as const, ms: 0 })),
    };
  }

  const edited = code !== tmpl.code;
  const builtinCount = tmpl.cases.length;
  const cases: CaseResult[] = all.map((c, i) => {
    const ms = 4 + ((code.length + i * 13) % 31);
    if (c.custom) {
      const actual = tmpl.cases[0].expected;
      const wants = c.expected.trim();
      return { ...c, actual, ms, state: !wants ? "ran" : wants === actual.trim() ? "pass" : "fail" };
    }
    if (edited && i === builtinCount - 1) return { ...c, actual: tweak(c.expected), ms, state: "fail" };
    return { ...c, actual: c.expected, ms, state: "pass" };
  });
  return { kind: "ok", out: tmpl.cases[0].expected, ms: 8 + ((code.length * 7) % 41), mem: (2.4 + (code.length % 17) / 10).toFixed(1), cases };
}

export function PlaygroundView() {
  const { askSenior } = useShell();
  const [lang, setLang] = useState<LangId>("cpp");
  const [codes, setCodes] = useState<Record<LangId, string>>(() => Object.fromEntries(LANGS.map((l) => [l.id, l.templates[0].code])) as Record<LangId, string>);
  const [tpl, setTpl] = useState<Record<LangId, string>>({ cpp: "hello", java: "hello", python: "hello", javascript: "hello" });
  const [stdin, setStdin] = useState("");
  const [tab, setTab] = useState<"output" | "tests" | "input">("output");
  const [custom, setCustom] = useState<TestCase[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<Result | null>(null);
  const [cursor, setCursor] = useState({ ln: 1, col: 1 });
  const [copied, setCopied] = useState<"code" | "out" | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const L = LANG_BY_ID[lang];
  const code = codes[lang];
  const failed = result?.cases.some((c) => c.state === "fail") ?? false;
  const passed = result?.cases.filter((c) => c.state === "pass").length ?? 0;
  const judged = result?.cases.filter((c) => c.state === "pass" || c.state === "fail").length ?? 0;

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  // Opened from a lesson with code to run: load it, and remember the way back.
  const [from, setFrom] = useState<{ title: string; href: string } | null>(null);
  /* eslint-disable react-hooks/set-state-in-effect -- sessionStorage only exists in the browser, so the hand-off can only be read after mount */
  useEffect(() => {
    const seed = takeSeed();
    if (!seed) return;
    setLang(seed.lang);
    setCodes((c) => ({ ...c, [seed.lang]: seed.code }));
    setFrom({ title: seed.title, href: seed.from });
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  const [simulated, setSimulated] = useState(false);

  const run = async () => {
    if (status === "running") return;
    setStatus("running");
    setTab("output");
    const live = await runnerEnabled();
    setSimulated(!live);
    if (!live) {
      timer.current = setTimeout(() => {
        const r = evaluate(L, code, tpl[lang], custom);
        setResult(r);
        setStatus(r.kind);
      }, 950);
      return;
    }
    try {
      const r = await evaluateRemote(L, code, tpl[lang], custom, stdin);
      setResult(r);
      setStatus(r.kind);
    } catch (e) {
      setResult({ kind: "error", title: "Couldn't run it", detail: e instanceof Error ? e.message : "The code runner didn't answer.", line: 0, cases: [] });
      setStatus("error");
    }
  };

  const idleOut = () => {
    if (timer.current) clearTimeout(timer.current);
    setStatus("idle");
    setResult(null);
    setCustom([]);
  };

  const copy = async (what: "code" | "out", text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(null), 1400);
    } catch {
      /* clipboard unavailable */
    }
  };

  const ask = () => {
    const snippet = code.length > 1800 ? code.slice(0, 1800) + "\n..." : code;
    const err = result?.kind === "error" ? `\n\nIt fails with:\n${result.detail}` : "";
    askSenior(`I'm in the ${L.label} playground. Can you look at my code?${err}\n\n\`\`\`\n${snippet}\n\`\`\``);
  };

  return (
    <div
      onKeyDown={(e) => {
        if (!e.defaultPrevented && (e.metaKey || e.ctrlKey) && e.key === "Enter") {
          e.preventDefault();
          run();
        }
      }}
      className="mx-auto flex w-full max-w-[1480px] flex-col px-4 py-5 sm:px-6 lg:h-[calc(100dvh-4rem)] lg:px-8 lg:py-6"
    >
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 lg:flex-nowrap">
        <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2 lg:flex-nowrap">
          <div className="min-w-0">
            <h1 className="text-[22px] font-semibold leading-tight tracking-[-0.03em] text-fg">Playground</h1>
            <p className="hidden text-[13px] text-fg-subtle 2xl:block">Write, run and test code without leaving your study flow.</p>
          </div>
          <div className="flex items-center gap-2">
            <LangMenu value={lang} onChange={(id) => { setLang(id); idleOut(); setCursor({ ln: 1, col: 1 }); }} />
            <TemplateMenu
              lang={L}
              active={tpl[lang]}
              onPick={(id) => {
                const t = L.templates.find((x) => x.id === id)!;
                setCodes((c) => ({ ...c, [lang]: t.code }));
                setTpl((x) => ({ ...x, [lang]: id }));
                setStdin(t.cases[0].input);
                idleOut();
              }}
            />
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCodes((c) => ({ ...c, [lang]: L.templates[0].code }));
              setTpl((x) => ({ ...x, [lang]: "hello" }));
              setStdin("");
              idleOut();
            }}
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-line px-3 text-[13px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg"
          >
            <Icon icon={RefreshIcon} size={14} /> <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            type="button"
            onClick={() => copy("code", code)}
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-line px-3 text-[13px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg"
          >
            <Icon icon={copied === "code" ? Tick02Icon : Copy01Icon} size={14} /> <span className="hidden sm:inline">{copied === "code" ? "Copied" : "Copy"}</span>
          </button>
          <button
            type="button"
            onClick={ask}
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-line px-3 text-[13px] font-medium text-fg transition-colors hover:border-line-strong hover:bg-hover"
          >
            <SenMark size={18} /> Ask Sen
          </button>
          <button
            type="button"
            onClick={run}
            disabled={status === "running"}
            className="inline-flex h-9 items-center gap-2.5 rounded-xl pl-3.5 pr-2.5 text-[13.5px] font-semibold transition-[background-color,transform] active:scale-[0.98] disabled:cursor-wait disabled:opacity-80 btn-primary"
          >
            <Icon icon={status === "running" ? Loading03Icon : PlayIcon} size={14} strokeWidth={2.4} className={status === "running" ? "animate-spin" : undefined} />
            {status === "running" ? "Running" : "Run"}
            <span className="hidden rounded-md bg-black/10 px-1.5 py-0.5 font-sans text-[11px] font-semibold sm:inline">⌘ ↵</span>
          </button>
        </div>
      </header>
      {simulated && status !== "idle" && status !== "running" && (
        <p className="mt-3 rounded-xl bg-subtle px-4 py-2.5 text-[12.5px] leading-relaxed text-fg-subtle">
          This was a simulated run. No real code runner is connected yet, so the output isn&apos;t from your actual code.
        </p>
      )}
      {from && (
        <div className="mt-3 flex items-center gap-3 rounded-2xl bg-accent-soft/60 px-4 py-2.5 text-[13px] text-fg-muted">
          <SenMark size={20} />
          <p className="min-w-0 flex-1">
            Code from <b className="font-medium text-fg">{from.title}</b>. Change it, run it, break it, then take what you learned back.
          </p>
          <Link href={from.href} className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-panel px-3 text-[12.5px] font-semibold text-fg ring-1 ring-line hover:bg-hover">
            Back to lesson
          </Link>
        </div>
      )}

      <div className="mt-4 grid min-h-0 flex-1 gap-4 lg:grid-cols-[minmax(0,1fr)_400px]">
        <section aria-label="Code editor" className="flex min-h-[440px] min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-panel lg:min-h-0">
          <div className="flex items-center justify-between gap-3 border-b border-line bg-subtle/60 px-2 pt-2">
            <div className="flex items-center gap-2 rounded-t-lg border border-b-0 border-line bg-panel px-3 py-2 text-[12.5px] font-medium text-fg">
              <Icon icon={FileCodeIcon} size={14} className="text-fg-subtle" />
              {L.file}
            </div>
            <span className="hidden pb-2 pr-2 text-[12px] text-fg-subtle sm:block">{L.version}</span>
          </div>

          <div className="min-h-0 flex-1">
            <CodeEditor
              value={code}
              lang={lang}
              label={`${L.label} code editor`}
              onChange={(v) => setCodes((c) => ({ ...c, [lang]: v }))}
              onRun={run}
              onCursor={(ln, col) => setCursor({ ln, col })}
            />
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-line bg-subtle/60 px-4 py-1.5 text-[12px] tabular-nums text-fg-subtle">
            <span>Ln {cursor.ln}, Col {cursor.col}</span>
            <span className="flex items-center gap-4">
              <span className="hidden sm:inline">Spaces: 4</span>
              <span className="hidden sm:inline">UTF-8</span>
              <span className="inline-flex items-center gap-1.5">
                <span className={cn("size-1.5 rounded-full", status === "running" ? "bg-streak" : status === "error" || failed ? "bg-danger" : status === "ok" ? "bg-success" : "bg-line-strong")} />
                {status === "running" ? "Running" : status === "error" ? "Failed" : status === "ok" ? (failed ? "Wrong answer" : "Accepted") : "Ready"}
              </span>
            </span>
          </div>
        </section>

        <section aria-label="Console" className="flex min-h-[340px] min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-panel lg:min-h-0">
          <div className="flex items-center justify-between gap-3 border-b border-line px-2 pt-2">
            <div role="tablist" aria-label="Console" className="flex gap-0.5">
              {(["output", "tests", "input"] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  onClick={() => setTab(id)}
                  className={cn(
                    "relative inline-flex h-9 items-center gap-2 rounded-t-lg px-3.5 text-[13px] font-medium transition-colors",
                    tab === id ? "text-fg" : "text-fg-subtle hover:text-fg",
                  )}
                >
                  {id === "output" ? "Output" : id === "tests" ? "Test cases" : "Input"}
                  {id === "input" && stdin.trim() && <span className="size-1.5 rounded-full bg-accent" />}
                  {id === "tests" && (
                    <span
                      className={cn(
                        "rounded-md px-1.5 py-px text-[11px] font-semibold tabular-nums",
                        !result ? "bg-subtle text-fg-subtle" : failed || result.kind === "error" ? "bg-danger/15 text-danger" : "bg-success/15 text-success",
                      )}
                    >
                      {result && result.kind === "ok" ? `${passed}/${judged || result.cases.length}` : L.templates.find((x) => x.id === tpl[lang])!.cases.length + custom.length}
                    </span>
                  )}
                  {tab === id && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-fg" />}
                </button>
              ))}
            </div>
            {tab === "output" && result?.kind === "ok" && (
              <button
                type="button"
                onClick={() => copy("out", result.out)}
                className="mb-1.5 mr-1 inline-flex h-7 items-center gap-1.5 rounded-lg px-2 text-[12px] font-medium text-fg-subtle transition-colors hover:bg-hover hover:text-fg"
              >
                <Icon icon={copied === "out" ? Tick02Icon : Copy01Icon} size={13} /> {copied === "out" ? "Copied" : "Copy"}
              </button>
            )}
          </div>

          <div className="thin-scroll min-h-0 flex-1 overflow-y-auto">
            {tab === "tests" ? (
              <Tests
                result={result}
                running={status === "running"}
                builtin={L.templates.find((x) => x.id === tpl[lang])!.cases}
                custom={custom}
                onAdd={(c) => setCustom((x) => [...x, c])}
                onRemove={(i) => setCustom((x) => x.filter((_, j) => j !== i))}
              />
            ) : tab === "input" ? (
              <label className="flex h-full flex-col p-4">
                <span className="text-[13px] font-medium text-fg">Standard input</span>
                <span className="mt-0.5 text-[12.5px] text-fg-subtle">Whatever you type here is fed to your program when it runs.</span>
                <textarea
                  value={stdin}
                  onChange={(e) => setStdin(e.target.value)}
                  spellCheck={false}
                  placeholder={"5\n3 1 4 1 5"}
                  className="mt-3 min-h-[180px] w-full flex-1 resize-none rounded-xl border border-line bg-canvas p-3.5 font-mono text-[13px] leading-relaxed text-fg placeholder:text-fg-subtle focus:border-line-strong focus:outline-none"
                />
              </label>
            ) : (
              <Output status={status} result={result} onExplain={ask} onShowInput={() => setTab("input")} hasInput={!!stdin.trim()} />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

function Output({ status, result, onExplain, onShowInput, hasInput }: { status: Status; result: Result | null; onExplain: () => void; onShowInput: () => void; hasInput: boolean }) {
  if (status === "running") {
    return (
      <div className="p-5" role="status" aria-live="polite">
        <p className="flex items-center gap-2.5 text-[13.5px] font-medium text-fg">
          <Icon icon={Loading03Icon} size={16} className="animate-spin text-accent" /> Compiling and running
        </p>
        <div className="mt-5 flex flex-col gap-2.5" aria-hidden="true">
          {[72, 54, 38].map((w) => (
            <div key={w} className="h-3 animate-pulse rounded-full bg-subtle" style={{ width: `${w}%` }} />
          ))}
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="grid h-full place-items-center p-8 text-center">
        <div className="max-w-[260px]">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-line bg-subtle text-fg-muted">
            <Icon icon={CommandLineIcon} size={22} />
          </span>
          <p className="mt-4 text-[14.5px] font-semibold tracking-[-0.01em] text-fg">Nothing has run yet</p>
          <p className="mt-1 text-[13px] leading-relaxed text-fg-muted">Press Run to see your program&apos;s output, run time and memory here.</p>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-[12px] text-fg-subtle">
            <Kbd>⌘</Kbd>
            <Kbd>↵</Kbd> to run from the editor
          </p>
          {!hasInput && (
            <button type="button" onClick={onShowInput} className="mt-4 text-[12.5px] font-medium text-accent-fg hover:underline">
              Add input for your program
            </button>
          )}
        </div>
      </div>
    );
  }

  if (result.kind === "error") {
    return (
      <div className="p-4">
        <div className="rounded-xl border border-danger/30 bg-danger/[0.07]">
          <p className="flex items-center gap-2 px-4 pt-3.5 text-[13.5px] font-semibold text-danger">
            <Icon icon={AlertCircleIcon} size={16} /> {result.title}
            <span className="ml-auto rounded-md bg-danger/15 px-1.5 py-0.5 text-[11.5px] font-semibold tabular-nums">Line {result.line}</span>
          </p>
          <pre className="thin-scroll overflow-x-auto whitespace-pre-wrap break-words px-4 pb-4 pt-3 font-mono text-[12.5px] leading-relaxed text-fg-muted">{result.detail}</pre>
        </div>
        <button
          type="button"
          onClick={onExplain}
          className="mt-3 flex w-full items-center gap-3 rounded-xl border border-line bg-subtle/60 p-3 text-left transition-colors hover:border-line-strong hover:bg-hover"
        >
          <SenMark size={30} />
          <span className="min-w-0 flex-1">
            <span className="block text-[13.5px] font-semibold text-fg">Explain this error</span>
            <span className="block text-[12.5px] text-fg-muted">Sen will point at the cause, not rewrite your code.</span>
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="flex flex-wrap items-center gap-2 text-[12px]">
        <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-success/15 px-2.5 font-semibold text-success">
          <Icon icon={CheckmarkCircle02Icon} size={13} /> Finished
        </span>
        <Chip icon={Clock01Icon}>{result.ms} ms</Chip>
        <Chip icon={CpuIcon}>{result.mem} MB</Chip>
        <Chip>Exit 0</Chip>
      </div>
      <pre className="thin-scroll mt-3 min-h-[120px] overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-line bg-canvas p-4 font-mono text-[13px] leading-relaxed text-fg">{result.out}</pre>
    </div>
  );
}

function Chip({ icon, children }: { icon?: Parameters<typeof Icon>[0]["icon"]; children: ReactNode }) {
  return (
    <span className="inline-flex h-6 items-center gap-1.5 rounded-full border border-line px-2.5 font-medium tabular-nums text-fg-muted">
      {icon && <Icon icon={icon} size={12} />}
      {children}
    </span>
  );
}

function useMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return { open, setOpen, ref };
}

function LangBadge({ lang, size = 22 }: { lang: Lang; size?: number }) {
  return (
    <span style={{ width: size, height: size, backgroundColor: lang.brand, borderRadius: size * 0.28 }} className="grid shrink-0 place-items-center shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]">
      {lang.id === "java" ? (
        <svg viewBox="0 0 24 24" width={size * 0.8} height={size * 0.8} aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12.3 2.6c1.9 1.9-1.7 3.1-.2 5.2" stroke="#E76F00" strokeWidth="1.6" />
          <path d="M15.2 4.6c1.1 1.2-.9 2-.1 3.3" stroke="#E76F00" strokeWidth="1.4" />
          <path d="M5.8 10.6h9.6v3.1c0 2.7-2.1 4.5-4.8 4.5s-4.8-1.8-4.8-4.5Z" fill="#5382A1" />
          <path d="M15.4 11.5h1.2a2.1 2.1 0 0 1 0 4.2h-1.6" stroke="#5382A1" strokeWidth="1.5" />
          <path d="M4.2 20.2c2.5 1 12.1 1 15.6 0" stroke="#5382A1" strokeWidth="1.5" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62} aria-hidden="true" fill={lang.ink}>
          <path d={lang.glyph} />
        </svg>
      )}
    </span>
  );
}

const triggerCls = "inline-flex h-9 items-center gap-2 rounded-xl border border-line bg-panel px-3 text-[13px] font-medium text-fg transition-colors hover:border-line-strong aria-expanded:border-line-strong aria-expanded:bg-hover";

export function LangMenu({ value, onChange }: { value: LangId; onChange: (v: LangId) => void }) {
  const { open, setOpen, ref } = useMenu();
  const cur = LANG_BY_ID[value];
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={triggerCls}>
        <LangBadge lang={cur} size={20} />
        {cur.label}
        <Icon icon={ArrowDown01Icon} size={14} className={cn("text-fg-subtle transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div role="listbox" aria-label="Language" className={cn(popoverPanel, "left-0 top-full mt-1.5 w-[230px]")}>
          {LANGS.map((l) => (
            <button
              key={l.id}
              type="button"
              role="option"
              aria-selected={l.id === value}
              onClick={() => {
                onChange(l.id);
                setOpen(false);
              }}
              className={cn(menuItem, "h-auto gap-3 py-2", l.id === value && "bg-hover text-fg")}
            >
              <LangBadge lang={l} />
              <span className="min-w-0 flex-1">
                <span className="block text-[13.5px] font-medium leading-tight text-fg">{l.label}</span>
                <span className="block text-[11.5px] leading-tight text-fg-subtle">{l.version}</span>
              </span>
              {l.id === value && <Icon icon={Tick02Icon} size={14} strokeWidth={2.4} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function TemplateMenu({ lang, active, onPick }: { lang: Lang; active: string; onPick: (id: string) => void }) {
  const { open, setOpen, ref } = useMenu();
  const cur = lang.templates.find((t) => t.id === active) ?? lang.templates[0];
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={triggerCls}>
        <span className="text-fg-subtle">Template</span>
        <span className="max-w-[120px] truncate">{cur.name}</span>
        <Icon icon={ArrowDown01Icon} size={14} className={cn("text-fg-subtle transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div role="listbox" aria-label="Template" className={cn(popoverPanel, "left-0 top-full mt-1.5 w-[270px]")}>
          <p className="px-2 pb-1 pt-1 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">Start from</p>
          {lang.templates.map((t) => (
            <button
              key={t.id}
              type="button"
              role="option"
              aria-selected={t.id === active}
              onClick={() => {
                onPick(t.id);
                setOpen(false);
              }}
              className={cn(menuItem, "h-auto justify-between py-2", t.id === active && "bg-hover text-fg")}
            >
              <span className="min-w-0">
                <span className="block text-[13.5px] font-medium leading-tight text-fg">{t.name}</span>
                <span className="block text-[11.5px] leading-tight text-fg-subtle">{t.hint}</span>
              </span>
              {t.id === active && <Icon icon={Tick02Icon} size={14} strokeWidth={2.4} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const STATE: Record<CaseState, { icon: Parameters<typeof Icon>[0]["icon"]; cls: string; label: string }> = {
  pass: { icon: CheckmarkCircle02Icon, cls: "text-success", label: "Passed" },
  fail: { icon: CancelCircleIcon, cls: "text-danger", label: "Wrong answer" },
  ran: { icon: CheckmarkCircle02Icon, cls: "text-accent-fg", label: "Ran" },
  skipped: { icon: MinusSignCircleIcon, cls: "text-fg-subtle", label: "Not run" },
  idle: { icon: MinusSignCircleIcon, cls: "text-line-strong", label: "Waiting" },
};

function Tests({ result, running, builtin, custom, onAdd, onRemove }: { result: Result | null; running: boolean; builtin: TestCase[]; custom: TestCase[]; onAdd: (c: TestCase) => void; onRemove: (i: number) => void }) {
  const [open, setOpen] = useState<number | null>(0);
  const [adding, setAdding] = useState(false);
  const [input, setInput] = useState("");
  const [expected, setExpected] = useState("");

  const rows: CaseResult[] =
    result && !running
      ? result.cases
      : [...builtin.map((c) => ({ ...c, custom: false })), ...custom.map((c) => ({ ...c, custom: true }))].map((c) => ({ ...c, actual: "", state: "idle" as const, ms: 0 }));

  const judged = rows.filter((r) => r.state === "pass" || r.state === "fail");
  const passed = rows.filter((r) => r.state === "pass").length;
  const hasRun = !!result && !running;
  const avg = judged.length ? Math.round(judged.reduce((a, r) => a + r.ms, 0) / judged.length) : 0;
  const allGood = hasRun && result.kind === "ok" && judged.length > 0 && passed === judged.length;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({ name: `Custom ${custom.length + 1}`, input, expected });
    setInput("");
    setExpected("");
    setAdding(false);
    setOpen(builtin.length + custom.length);
  };

  return (
    <div className="p-4">
      <div className="rounded-xl border border-line bg-subtle/50 p-3.5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[12px] font-medium text-fg-subtle">{hasRun ? (result.kind === "error" ? "Could not run" : allGood ? "All test cases passed" : "Some test cases failed") : running ? "Judging" : "Ready to judge"}</p>
            <p className="mt-1 text-[26px] font-semibold leading-none tabular-nums tracking-[-0.03em] text-fg">
              {hasRun && result.kind === "ok" ? (
                <>
                  <span className={allGood ? "text-success" : "text-fg"}>{passed}</span>
                  <span className="text-fg-subtle">/{judged.length || rows.length}</span>
                </>
              ) : (
                <span className="text-fg-subtle">{rows.length} cases</span>
              )}
            </p>
          </div>
          {hasRun && result.kind === "ok" && avg > 0 && <p className="pb-0.5 text-[12px] tabular-nums text-fg-subtle">Avg {avg} ms</p>}
        </div>
        <div className="mt-3 flex gap-1" aria-hidden="true">
          {rows.map((r, i) => (
            <span key={i} className={cn("h-1.5 flex-1 rounded-full", r.state === "pass" || r.state === "ran" ? "bg-success" : r.state === "fail" ? "bg-danger" : "bg-line-strong/60", running && "animate-pulse")} />
          ))}
        </div>
        {hasRun && result.kind === "error" && <p className="mt-3 text-[12.5px] text-fg-muted">Fix the error on line {result.line} and run again to judge these cases.</p>}
      </div>

      <ul className="mt-3 flex flex-col gap-1.5">
        {rows.map((r, i) => {
          const st = STATE[r.state];
          const isOpen = open === i;
          return (
            <li key={`${r.name}-${i}`} className={cn("overflow-hidden rounded-xl border bg-panel transition-colors", isOpen ? "border-line-strong" : "border-line")}>
              <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i)} className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-hover">
                <Icon icon={st.icon} size={17} className={st.cls} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-[13.5px] font-medium text-fg">
                    <span className="truncate">{r.name}</span>
                    {r.custom && <span className="shrink-0 rounded bg-subtle px-1.5 py-px text-[10px] font-semibold uppercase tracking-[0.04em] text-fg-muted">Custom</span>}
                  </span>
                  <span className={cn("block text-[12px]", r.state === "fail" ? "text-danger" : "text-fg-subtle")}>
                    {st.label}
                    {r.ms > 0 && <span className="text-fg-subtle"> · {r.ms} ms</span>}
                  </span>
                </span>
                <Icon icon={ArrowRight01Icon} size={14} className={cn("text-fg-subtle transition-transform", isOpen && "rotate-90")} />
              </button>

              {isOpen && (
                <div className="flex flex-col gap-3 border-t border-line px-3.5 pb-3.5 pt-3">
                  <Block label="Input" text={r.input} empty="No input" />
                  {r.expected.trim() && <Block label="Expected output" text={r.expected} tone="good" />}
                  {r.state !== "idle" && r.state !== "skipped" && <Block label="Your output" text={r.actual} tone={r.state === "fail" ? "bad" : undefined} />}
                  {r.state === "skipped" && <p className="text-[12.5px] text-fg-subtle">This case was not run because the code did not compile.</p>}
                  {r.custom && (
                    <button type="button" onClick={() => { onRemove(i - builtin.length); setOpen(null); }} className="inline-flex h-7 w-fit items-center gap-1.5 rounded-lg px-2 text-[12px] font-medium text-fg-subtle transition-colors hover:bg-hover hover:text-danger">
                      <Icon icon={Delete02Icon} size={13} /> Remove case
                    </button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {adding ? (
        <form onSubmit={submit} className="mt-3 flex flex-col gap-2.5 rounded-xl border border-line-strong bg-panel p-3.5">
          <label className="block">
            <span className="text-[12px] font-medium text-fg-muted">Input</span>
            <textarea autoFocus value={input} onChange={(e) => setInput(e.target.value)} spellCheck={false} rows={3} className="mt-1 w-full resize-none rounded-lg border border-line bg-canvas p-2.5 font-mono text-[12.5px] leading-relaxed text-fg focus:border-line-strong focus:outline-none" />
          </label>
          <label className="block">
            <span className="text-[12px] font-medium text-fg-muted">Expected output <span className="font-normal text-fg-subtle">(optional)</span></span>
            <textarea value={expected} onChange={(e) => setExpected(e.target.value)} spellCheck={false} rows={2} className="mt-1 w-full resize-none rounded-lg border border-line bg-canvas p-2.5 font-mono text-[12.5px] leading-relaxed text-fg focus:border-line-strong focus:outline-none" />
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setAdding(false)} className="h-8 rounded-lg px-3 text-[12.5px] font-medium text-fg-muted hover:bg-hover">Cancel</button>
            <button type="submit" className="h-8 rounded-lg bg-fg px-3.5 text-[12.5px] font-semibold text-panel transition-opacity hover:opacity-90">Add case</button>
          </div>
        </form>
      ) : (
        <button type="button" onClick={() => setAdding(true)} className="mt-3 flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong text-[13px] font-medium text-fg-muted transition-colors hover:border-fg-subtle hover:text-fg">
          <Icon icon={Add01Icon} size={14} strokeWidth={2.2} /> Add custom case
        </button>
      )}
    </div>
  );
}

function Block({ label, text, empty, tone }: { label: string; text: string; empty?: string; tone?: "good" | "bad" }) {
  return (
    <div>
      <p className="mb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">{label}</p>
      <pre
        className={cn(
          "thin-scroll overflow-x-auto whitespace-pre-wrap break-words rounded-lg border p-2.5 font-mono text-[12.5px] leading-relaxed",
          tone === "bad" ? "border-danger/30 bg-danger/[0.07] text-fg" : tone === "good" ? "border-success/25 bg-success/[0.06] text-fg" : "border-line bg-canvas text-fg",
          !text.trim() && "italic text-fg-subtle",
        )}
      >
        {text.trim() ? text.replace(/\n+$/, "") : (empty ?? "(empty)")}
      </pre>
    </div>
  );
}
