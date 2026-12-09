"use client";

import { ArrowLeft01Icon, ArrowRight01Icon, CheckmarkCircle02Icon, Clock01Icon, CpuIcon, Loading03Icon, PlayIcon, RefreshIcon, AlertCircleIcon, Idea01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { Fragment, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { DETAILS, starterFor, type Detail } from "@/lib/practice/problem-detail";
import { PROBLEMS, type Problem } from "@/lib/practice/data";
import { practice, useSolved } from "@/lib/practice/store";
import { CodeEditor } from "../playground/code-editor";
import { LangMenu } from "../playground/playground-view";
import { type LangId } from "../playground/templates";
import { useShell } from "../shell/shell-context";
import { Icon, Kbd, SenMark } from "../ui";
import { CompanyLogo } from "./company-logo";
import { DiffBadge } from "./controls";

type Verdict =
  | { mode: "run" | "submit"; kind: "compile"; title: string; detail: string; line: number }
  | { mode: "run" | "submit"; kind: "wrong"; idx: number; got: string; passed: number; total: number }
  | { mode: "run" | "submit"; kind: "ok"; ms: number; mem: string; beat: number; total: number };

const FILE: Record<LangId, string> = { cpp: "solution.cpp", java: "Solution.java", python: "solution.py", javascript: "solution.js" };

function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(`[^`]+`)/).map((part, i) =>
        part.startsWith("`") ? (
          <code key={i} className="rounded-md bg-subtle px-1.5 py-0.5 font-mono text-[12.5px] text-fg">{part.slice(1, -1)}</code>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

function guess(det: Detail) {
  const r = det.sig.ret;
  return r === "bool" ? "false" : r === "int" ? "0" : r.endsWith("[]") ? "[]" : "null";
}

function unbalanced(code: string): { line: number; ch: string } | null {
  const stack: { ch: string; line: number }[] = [];
  const pair: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  let bad: { line: number; ch: string } | null = null;
  code.split("\n").forEach((ln, i) => {
    const clean = ln.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, "").replace(/(\/\/|#).*$/, "");
    for (const ch of clean) {
      if ("([{".includes(ch)) stack.push({ ch, line: i + 1 });
      else if (pair[ch]) {
        const top = stack.pop();
        if (!top || top.ch !== pair[ch]) bad = bad ?? { line: i + 1, ch };
      }
    }
  });
  return bad ?? (stack.length ? { line: stack[stack.length - 1].line, ch: stack[stack.length - 1].ch } : null);
}

export function ProblemWorkspace({ problem }: { problem: Problem }) {
  const det = DETAILS[problem.id];
  const { askSenior } = useShell();
  const solved = useSolved();
  const isSolved = solved.has(problem.id);

  const [lang, setLang] = useState<LangId>("python");
  const [codes, setCodes] = useState<Record<LangId, string>>(() => ({
    cpp: starterFor(det, "cpp"),
    java: starterFor(det, "java"),
    python: starterFor(det, "python"),
    javascript: starterFor(det, "javascript"),
  }));
  const [left, setLeft] = useState<"description" | "hints">("description");
  const [shownHints, setShownHints] = useState(0);
  const [con, setCon] = useState<"cases" | "result">("cases");
  const [caseIdx, setCaseIdx] = useState(0);
  const [status, setStatus] = useState<"idle" | "running">("idle");
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [cursor, setCursor] = useState({ ln: 1, col: 1 });
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const cases = det.examples.map((e, i) => ({ name: `Case ${i + 1}`, input: e.input, expected: e.output }));
  const code = codes[lang];
  const starter = starterFor(det, lang);
  const idx = PROBLEMS.findIndex((p) => p.id === problem.id);
  const nextProblem = PROBLEMS.find((p, i) => i > idx && !solved.has(p.id)) ?? PROBLEMS[(idx + 1) % PROBLEMS.length];

  const execute = (mode: "run" | "submit") => {
    if (status === "running") return;
    setStatus("running");
    setCon("result");
    timer.current = setTimeout(() => {
      const total = mode === "submit" ? cases.length + 24 : cases.length;
      const bad = unbalanced(code);
      let v: Verdict;
      if (bad) {
        const compiled = lang === "python" || lang === "javascript" ? "SyntaxError" : "Compile Error";
        const msg = lang === "python" ? `File "${FILE[lang]}", line ${bad.line}\nSyntaxError: '${bad.ch}' was never closed` : lang === "javascript" ? `${FILE[lang]}:${bad.line}\nSyntaxError: Unexpected token '${bad.ch}'` : `${FILE[lang]}:${bad.line}:1: error: expected '${bad.ch === "(" ? ")" : bad.ch === "[" ? "]" : "}"}' before end of input`;
        v = { mode, kind: "compile", title: compiled, detail: msg, line: bad.line };
      } else if (code.trim() === starter.trim()) {
        v = { mode, kind: "wrong", idx: 0, got: guess(det), passed: 0, total };
      } else {
        v = { mode, kind: "ok", ms: 3 + (code.length % 38), mem: (13.2 + (code.length % 29) / 10).toFixed(1), beat: 55 + (code.length % 40), total };
        if (mode === "submit") practice.solve(problem.id);
      }
      setVerdict(v);
      if (v.kind === "wrong") setCaseIdx(v.idx);
      setStatus("idle");
    }, 900);
  };

  const ask = () => {
    const snippet = code.length > 1800 ? code.slice(0, 1800) + "\n..." : code;
    const why = verdict && verdict.kind !== "ok" ? `\n\nIt currently fails: ${verdict.kind === "compile" ? verdict.detail : "wrong answer on " + cases[verdict.idx].name}` : "";
    askSenior(`I'm solving "${problem.title}" in ${lang}. Give me a nudge without the full answer.${why}\n\n\`\`\`\n${snippet}\n\`\`\``);
  };

  return (
    <div
      onKeyDown={(e) => {
        if (!e.defaultPrevented && (e.metaKey || e.ctrlKey) && e.key === "Enter") {
          e.preventDefault();
          execute("run");
        }
      }}
      className="mx-auto flex w-full max-w-[1480px] flex-col px-4 py-4 sm:px-6 lg:h-[calc(100dvh-4rem)] lg:px-6"
    >
      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-2">
        {/* ---------------- problem statement ---------------- */}
        <section aria-label="Problem" className="flex min-h-[520px] min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-panel lg:min-h-0">
          <div className="border-b border-line px-5 pt-3.5">
            <div className="flex items-center justify-between gap-3">
              <Link href="/practice/problems" className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-fg-subtle transition-colors hover:text-fg">
                <Icon icon={ArrowLeft01Icon} size={13} /> Problems
              </Link>
              {isSolved && (
                <span className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-success">
                  <Icon icon={CheckmarkCircle02Icon} size={15} /> Solved
                </span>
              )}
            </div>
            <h1 className="mt-3 text-[22px] font-semibold leading-tight tracking-[-0.03em] text-fg">
              <span className="mr-2 font-medium text-fg-subtle">{idx + 1}.</span>
              {problem.title}
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <DiffBadge d={problem.diff} />
              <span className="rounded-md bg-subtle px-2 py-0.5 text-[12px] font-medium text-fg-muted">{problem.topic}</span>
              <span className="rounded-md bg-subtle px-2 py-0.5 text-[12px] font-medium text-fg-muted">{problem.pattern}</span>
            </div>
            <div role="tablist" aria-label="Problem sections" className="mt-3 flex gap-1">
              {(["description", "hints"] as const).map((t) => (
                <button key={t} type="button" role="tab" aria-selected={left === t} onClick={() => setLeft(t)} className={cn("relative inline-flex h-9 items-center gap-1.5 px-2.5 text-[13px] font-medium transition-colors", left === t ? "text-fg" : "text-fg-subtle hover:text-fg")}>
                  {t === "description" ? "Description" : "Hints"}
                  {t === "hints" && <span className="text-[12px] tabular-nums text-fg-subtle">{det.hints.length}</span>}
                  {left === t && <span className="absolute inset-x-1 -bottom-px h-0.5 rounded-full bg-fg" />}
                </button>
              ))}
            </div>
          </div>

          <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-5 py-5">
            {left === "description" ? (
              <>
                <div className="flex flex-col gap-3.5 text-[14.5px] leading-relaxed text-fg-muted">
                  {det.statement.map((p, i) => (
                    <p key={i}><Rich text={p} /></p>
                  ))}
                </div>

                <div className="mt-7 flex flex-col gap-5">
                  {det.examples.map((e, i) => (
                    <div key={i}>
                      <h2 className="text-[14px] font-semibold text-fg">Example {i + 1}</h2>
                      <div className="mt-2 rounded-xl bg-subtle/60 px-4 py-3.5 font-mono text-[12.5px] leading-relaxed">
                        <p className="whitespace-pre-wrap break-words text-fg"><span className="font-sans font-semibold text-fg-subtle">Input: </span>{e.input}</p>
                        <p className="mt-1 whitespace-pre-wrap break-words text-fg"><span className="font-sans font-semibold text-fg-subtle">Output: </span>{e.output}</p>
                        {e.note && <p className="mt-1 font-sans text-[13px] text-fg-muted"><span className="font-semibold text-fg-subtle">Explanation: </span>{e.note}</p>}
                      </div>
                    </div>
                  ))}
                </div>

                <h2 className="mt-7 text-[14px] font-semibold text-fg">Constraints</h2>
                <ul className="mt-2.5 flex flex-col gap-1.5">
                  {det.constraints.map((c) => (
                    <li key={c} className="flex gap-2.5 text-[13.5px] text-fg-muted">
                      <span className="mt-2 size-1 shrink-0 rounded-full bg-fg-subtle" />
                      <code className="rounded-md bg-subtle px-1.5 py-0.5 font-mono text-[12.5px] text-fg">{c}</code>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-line pt-5">
                  <div>
                    <p className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">Asked by</p>
                    <ul className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                      {problem.companies.map((c) => (
                        <li key={c} className="flex items-center gap-2 text-[13px] text-fg-muted">
                          <CompanyLogo name={c} size={22} ring={false} /> {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">Acceptance</p>
                    <p className="mt-2 text-[15px] font-semibold tabular-nums text-fg">{problem.acc}%</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-3">
                <p className="text-[13.5px] text-fg-muted">Stuck? Reveal one hint at a time. Each one nudges you without giving the answer away.</p>
                {det.hints.map((h, i) =>
                  i < shownHints ? (
                    <div key={i} className="flex gap-3 rounded-xl border border-line bg-subtle/60 p-4">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-accent-soft text-[11.5px] font-semibold text-accent-fg">{i + 1}</span>
                      <p className="text-[14px] leading-relaxed text-fg"><Rich text={h} /></p>
                    </div>
                  ) : i === shownHints ? (
                    <button key={i} type="button" onClick={() => setShownHints(i + 1)} className="flex items-center gap-3 rounded-xl border border-dashed border-line-strong p-4 text-left text-[13.5px] font-medium text-fg-muted transition-colors hover:border-fg-subtle hover:text-fg">
                      <Icon icon={Idea01Icon} size={17} /> Show hint {i + 1}
                    </button>
                  ) : null,
                )}
                <button type="button" onClick={ask} className="mt-1 flex items-center gap-3 rounded-xl border border-line p-3 text-left transition-colors hover:border-line-strong hover:bg-hover">
                  <SenMark size={28} />
                  <span className="text-[13.5px] text-fg-muted"><span className="font-semibold text-fg">Still stuck?</span> Ask Sen for a nudge.</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* ---------------- editor + console ---------------- */}
        <div className="flex min-h-0 min-w-0 flex-col gap-3">
          <section aria-label="Code editor" className="flex min-h-[380px] min-w-0 flex-1 flex-col overflow-hidden rounded-xl border border-line bg-panel">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-3 py-2">
              <div className="flex items-center gap-2">
                <LangMenu value={lang} onChange={(l) => { setLang(l); setCursor({ ln: 1, col: 1 }); }} />
                <span className="hidden text-[12.5px] text-fg-subtle sm:inline">{FILE[lang]}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => { setCodes((c) => ({ ...c, [lang]: starter })); setVerdict(null); }} className="grid size-9 place-items-center rounded-lg text-fg-subtle transition-colors hover:bg-hover hover:text-fg" aria-label="Reset code" title="Reset code">
                  <Icon icon={RefreshIcon} size={15} />
                </button>
                <button type="button" onClick={ask} className="inline-flex h-9 items-center gap-2 rounded-lg border border-line px-2.5 text-[13px] font-medium text-fg transition-colors hover:border-line-strong hover:bg-hover">
                  <SenMark size={17} /> <span className="hidden sm:inline">Ask Sen</span>
                </button>
                <button type="button" onClick={() => execute("run")} disabled={status === "running"} className="inline-flex h-9 items-center gap-2 rounded-lg border border-line px-3 text-[13px] font-semibold text-fg transition-colors hover:border-line-strong hover:bg-hover disabled:cursor-wait disabled:opacity-70">
                  <Icon icon={status === "running" ? Loading03Icon : PlayIcon} size={13} strokeWidth={2.4} className={status === "running" ? "animate-spin" : undefined} /> Run
                  <Kbd className="hidden sm:inline-flex">⌘↵</Kbd>
                </button>
                <button type="button" onClick={() => execute("submit")} disabled={status === "running"} className="inline-flex h-9 items-center rounded-lg px-3.5 text-[13px] font-semibold transition-colors disabled:cursor-wait disabled:opacity-70 btn-primary">
                  Submit
                </button>
              </div>
            </div>
            <div className="min-h-0 flex-1">
              <CodeEditor value={code} lang={lang} label={`${problem.title} solution`} onChange={(v) => setCodes((c) => ({ ...c, [lang]: v }))} onRun={() => execute("run")} onCursor={(ln, col) => setCursor({ ln, col })} />
            </div>
            <div className="flex items-center justify-between border-t border-line bg-subtle/50 px-4 py-1.5 text-[12px] tabular-nums text-fg-subtle">
              <span>Ln {cursor.ln}, Col {cursor.col}</span>
              <span>Saved</span>
            </div>
          </section>

          <section aria-label="Console" className="flex h-[300px] min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-panel lg:h-[40%] lg:min-h-[250px]">
            <div role="tablist" aria-label="Console" className="flex gap-0.5 border-b border-line px-2 pt-1.5">
              {(["cases", "result"] as const).map((t) => (
                <button key={t} type="button" role="tab" aria-selected={con === t} onClick={() => setCon(t)} className={cn("relative inline-flex h-9 items-center gap-2 px-3 text-[13px] font-medium transition-colors", con === t ? "text-fg" : "text-fg-subtle hover:text-fg")}>
                  {t === "cases" ? "Testcase" : "Result"}
                  {t === "result" && verdict && <span className={cn("size-1.5 rounded-full", verdict.kind === "ok" ? "bg-success" : "bg-danger")} />}
                  {con === t && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-fg" />}
                </button>
              ))}
            </div>

            <div className="thin-scroll min-h-0 flex-1 overflow-y-auto p-4">
              {con === "cases" ? (
                <CasePanel cases={cases} idx={caseIdx} onPick={setCaseIdx} />
              ) : status === "running" ? (
                <div role="status" aria-live="polite">
                  <p className="flex items-center gap-2.5 text-[13.5px] font-medium text-fg"><Icon icon={Loading03Icon} size={16} className="animate-spin text-accent" /> Running your code</p>
                  <div className="mt-4 flex flex-col gap-2.5" aria-hidden="true">
                    {[70, 50, 34].map((w) => <div key={w} className="h-3 animate-pulse rounded-full bg-subtle" style={{ width: `${w}%` }} />)}
                  </div>
                </div>
              ) : !verdict ? (
                <div className="grid h-full place-items-center text-center">
                  <p className="max-w-[34ch] text-[13px] leading-relaxed text-fg-muted">Run your code to check it against the sample cases, or Submit to test it against everything.</p>
                </div>
              ) : verdict.kind === "compile" ? (
                <div>
                  <p className="flex items-center gap-2 text-[15px] font-semibold text-danger"><Icon icon={AlertCircleIcon} size={17} /> {verdict.title}<span className="ml-auto rounded-md bg-danger/15 px-1.5 py-0.5 text-[11.5px] tabular-nums">Line {verdict.line}</span></p>
                  <pre className="thin-scroll mt-3 overflow-x-auto whitespace-pre-wrap break-words rounded-lg border border-danger/30 bg-danger/[0.07] p-3 font-mono text-[12.5px] leading-relaxed text-fg-muted">{verdict.detail}</pre>
                  <button type="button" onClick={ask} className="mt-3 inline-flex h-8 items-center gap-2 rounded-lg border border-line px-3 text-[12.5px] font-medium text-fg-muted hover:bg-hover hover:text-fg"><SenMark size={16} /> Explain this error</button>
                </div>
              ) : verdict.kind === "wrong" ? (
                <div>
                  <p className="flex items-baseline gap-3"><span className="text-[17px] font-semibold text-danger">Wrong Answer</span><span className="text-[12.5px] tabular-nums text-fg-subtle">{verdict.passed} / {verdict.total} testcases passed</span></p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {cases.map((c, i) => (
                      <button key={c.name} type="button" onClick={() => setCaseIdx(i)} className={cn("inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] font-medium", caseIdx === i ? "bg-active text-fg" : "text-fg-muted hover:bg-hover")}>
                        <span className={cn("size-1.5 rounded-full", i < verdict.idx ? "bg-success" : i === verdict.idx ? "bg-danger" : "bg-line-strong")} />{c.name}
                      </button>
                    ))}
                  </div>
                  <Block label="Input" text={cases[caseIdx].input} />
                  <Block label="Your output" text={caseIdx === verdict.idx ? verdict.got : cases[caseIdx].expected} tone={caseIdx === verdict.idx ? "bad" : undefined} />
                  <Block label="Expected" text={cases[caseIdx].expected} tone="good" />
                </div>
              ) : (
                <div>
                  <p className="flex items-center gap-2 text-[17px] font-semibold text-success"><Icon icon={CheckmarkCircle02Icon} size={19} /> {verdict.mode === "submit" ? "Accepted" : "Sample cases passed"}</p>
                  <p className="mt-1 text-[12.5px] tabular-nums text-fg-subtle">{verdict.total} / {verdict.total} testcases passed</p>
                  {verdict.mode === "submit" ? (
                    <>
                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <div className="rounded-xl border border-line p-3"><p className="flex items-center gap-1.5 text-[12px] text-fg-subtle"><Icon icon={Clock01Icon} size={13} /> Runtime</p><p className="mt-1 text-[18px] font-semibold tabular-nums text-fg">{verdict.ms} ms</p><p className="text-[12px] text-fg-subtle">Beats {verdict.beat}%</p></div>
                        <div className="rounded-xl border border-line p-3"><p className="flex items-center gap-1.5 text-[12px] text-fg-subtle"><Icon icon={CpuIcon} size={13} /> Memory</p><p className="mt-1 text-[18px] font-semibold tabular-nums text-fg">{verdict.mem} MB</p><p className="text-[12px] text-fg-subtle">Beats {Math.max(30, verdict.beat - 14)}%</p></div>
                      </div>
                      <Link href={`/practice/problems/${nextProblem.id}`} className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg btn-primary px-3.5 text-[13px] font-semibold">Next: {nextProblem.title} <Icon icon={ArrowRight01Icon} size={14} /></Link>
                    </>
                  ) : (
                    <p className="mt-3 text-[13px] text-fg-muted">Looks good. Submit when you are ready to run the full set of tests.</p>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function CasePanel({ cases, idx, onPick }: { cases: { name: string; input: string; expected: string }[]; idx: number; onPick: (i: number) => void }) {
  const c = cases[idx];
  return (
    <div>
      <div className="flex flex-wrap gap-1.5">
        {cases.map((x, i) => (
          <button key={x.name} type="button" onClick={() => onPick(i)} className={cn("h-7 rounded-lg px-2.5 text-[12.5px] font-medium transition-colors", idx === i ? "bg-active text-fg" : "text-fg-muted hover:bg-hover")}>{x.name}</button>
        ))}
      </div>
      <Block label="Input" text={c.input} />
      <Block label="Expected output" text={c.expected} tone="good" />
    </div>
  );
}

function Block({ label, text, tone }: { label: string; text: string; tone?: "good" | "bad" }) {
  return (
    <div className="mt-3">
      <p className="mb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">{label}</p>
      <pre className={cn("thin-scroll overflow-x-auto whitespace-pre-wrap break-words rounded-lg border p-2.5 font-mono text-[12.5px] leading-relaxed text-fg", tone === "bad" ? "border-danger/30 bg-danger/[0.07]" : tone === "good" ? "border-success/25 bg-success/[0.06]" : "border-line bg-canvas")}>{text}</pre>
    </div>
  );
}
