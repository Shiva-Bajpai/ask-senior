"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getSidebarMode, setSidebar, type SidebarMode } from "@/lib/preferences";
import { buildReport, extractSkills, familyFor, pickQuestions, scoreAnswer, QUESTION_BANK, type Answer, type Config, type Question, type Report } from "@/lib/interview/data";
import { interviewHistory, usePastInterviews, type PastInterview } from "@/lib/interview/history";
import { Lobby, Prep } from "./prep";
import { Judging, ReportView } from "./report";
import { Room } from "./room";
import { DEFAULT_DRAFT, Landing, Wizard, toConfig, type Draft } from "./setup";
import "./interview.css";

type Stage = "home" | "create" | "prep" | "lobby" | "room" | "judging" | "report";

/** setup → Sen reads the brief → waiting room → live interview → Sen reviews → scorecard and plan */
export function InterviewView() {
  const [stage, setStage] = useState<Stage>("home");
  const [draft, setDraft] = useState<Draft>(DEFAULT_DRAFT);
  const [cfg, setCfg] = useState<Config | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [voice, setVoice] = useState(true);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [report, setReport] = useState<Report | null>(null);
  const [prev, setPrev] = useState<number | null>(null);
  const [run, setRun] = useState(0);
  const past = usePastInterviews();

  // Focus: the sidebar shrinks to icons in the waiting room and disappears during the interview.
  // It is temporary (not saved) and goes back to what the learner had when they leave.
  const saved = useRef<SidebarMode | null>(null);
  useEffect(() => {
    const want: SidebarMode | null = stage === "lobby" ? "icons" : stage === "room" || stage === "judging" ? "hidden" : null;
    if (want) {
      if (saved.current === null) saved.current = getSidebarMode();
      setSidebar(want, false);
    } else if (saved.current) {
      setSidebar(saved.current, false);
      saved.current = null;
    }
  }, [stage]);
  useEffect(
    () => () => {
      if (saved.current) setSidebar(saved.current, false);
    },
    [],
  );

  const start = () => {
    const c = toConfig(draft);
    setCfg(c);
    setQuestions(pickQuestions(c.family, c.count, c.focus, c.skills));
    setStage("prep");
  };

  const finish = useCallback(
    (a: Answer[]) => {
      setAnswers(a);
      setStage("judging");
    },
    [],
  );

  const judged = useMemo(() => {
    if (!cfg) return null;
    const graded = answers.map((a) => scoreAnswer(QUESTION_BANK[a.qid], a, cfg.style));
    return graded.length ? buildReport(graded, cfg.level, cfg.role, cfg.style) : null;
  }, [answers, cfg]);

  const onJudged = useCallback(() => {
    if (!cfg || !judged) {
      setStage("home");
      return;
    }
    setPrev(past[0]?.score ?? null);
    setReport(judged);
    interviewHistory.add({ id: `${Date.now()}`, at: Date.now(), role: cfg.role, company: cfg.company, score: judged.overall, questions: judged.graded.length, gaps: judged.gaps, cfg, answers });
    setStage("report");
  }, [cfg, judged, past, answers]);

  const again = () => {
    if (!cfg) return;
    setQuestions(pickQuestions(cfg.family, cfg.count, cfg.focus, cfg.skills));
    setRun((r) => r + 1);
    setStage("lobby");
  };

  // From the list of past interviews: reopen a scorecard, or take the same interview again.
  const openPast = (p: PastInterview) => {
    if (!p.cfg || !p.answers?.length) return;
    const graded = p.answers.map((a) => scoreAnswer(QUESTION_BANK[a.qid], a, p.cfg!.style));
    const i = past.findIndex((x) => x.id === p.id);
    setCfg(p.cfg);
    setAnswers(p.answers);
    setPrev(i >= 0 ? (past[i + 1]?.score ?? null) : null);
    setReport(buildReport(graded, p.cfg.level, p.cfg.role, p.cfg.style));
    setStage("report");
  };
  const retakePast = (p: PastInterview) => {
    // Older entries were saved without their setup, so rebuild a sensible one from the role and company.
    const family = familyFor(p.role);
    const c: Config = p.cfg ?? { family, role: p.role, company: p.company, level: "newgrad", jd: "", skills: extractSkills("", family), focus: "mixed", count: 5, style: "standard" };
    setCfg(c);
    setQuestions(pickQuestions(c.family, c.count, c.focus, c.skills));
    setRun((r) => r + 1);
    setStage("prep");
  };

  const retry = (qid: string) => {
    setQuestions([QUESTION_BANK[qid]]);
    setRun((r) => r + 1);
    setStage("lobby");
  };

  if (stage === "home") return <Landing onCreate={() => { setDraft(DEFAULT_DRAFT); setStage("create"); }} onOpen={openPast} onRetake={retakePast} />;
  if (stage === "create" || !cfg) return <Wizard draft={draft} setDraft={setDraft} onCancel={() => setStage("home")} onCreate={start} />;
  if (stage === "prep") return <Prep cfg={cfg} questions={questions} onBack={() => setStage("create")} onNext={() => setStage("lobby")} />;
  if (stage === "lobby") return <Lobby cfg={cfg} count={questions.length} voice={voice} setVoice={setVoice} onJoin={() => setStage("room")} />;
  if (stage === "room") return <Room key={run} cfg={cfg} questions={questions} voice={voice} onFinish={finish} onExit={() => setStage("home")} />;
  if (stage === "judging") return <Judging onDone={onJudged} />;
  if (report) return <ReportView cfg={cfg} report={report} prev={prev} onAgain={again} onRetry={retry} />;
  return null;
}
