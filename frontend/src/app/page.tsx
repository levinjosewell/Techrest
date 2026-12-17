"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Shot = { hit: boolean; reaction_ms: number; x: number; y: number; at_ms: number };
type Report = {
  id: number; accuracy: number; avg_reaction_ms: number; hits: number; misses: number;
  score: number; duration_seconds: number; coaching: { title: string; detail: string; priority: string }[];
  created_at: string;
};
type Target = { x: number; y: number; key: number };

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export default function Home() {
  const [view, setView] = useState<"overview" | "game" | "report">("overview");
  const [seconds, setSeconds] = useState(30);
  const [running, setRunning] = useState(false);
  const [target, setTarget] = useState<Target>({ x: 50, y: 50, key: 0 });
  const [shots, setShots] = useState<Shot[]>([]);
  const [targetBorn, setTargetBorn] = useState(0);
  const [report, setReport] = useState<Report | null>(null);
  const [history, setHistory] = useState<Report[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const area = useRef<HTMLDivElement>(null);

  const hits = shots.filter((s) => s.hit).length;
  const misses = shots.length - hits;
  const accuracy = shots.length ? Math.round((hits / shots.length) * 100) : 0;
  const avgReaction = hits ? Math.round(shots.filter((s) => s.hit).reduce((a, s) => a + s.reaction_ms, 0) / hits) : 0;

  async function loadHistory() {
    try {
      const res = await fetch(`${API}/api/v1/sessions`);
      if (res.ok) setHistory(await res.json());
    } catch { /* The game remains playable if the API is not running. */ }
  }
  useEffect(() => { void loadHistory(); }, []);

  function moveTarget() {
    const bounds = area.current?.getBoundingClientRect();
    const width = bounds?.width || 600;
    const height = bounds?.height || 380;
    setTarget((old) => ({ x: 7 + Math.random() * 86, y: 9 + Math.random() * 78, key: old.key + 1 }));
    setTargetBorn(Date.now());
  }

  function startGame() {
    setShots([]);
    setSeconds(30);
    setReport(null);
    setError("");
    setRunning(true);
    setView("game");
    setTimeout(moveTarget, 80);
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          if (timer.current) clearInterval(timer.current);
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  }

  useEffect(() => {
    if (!running && seconds === 0 && view === "game") void finishSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, seconds, view]);

  function shoot(hit: boolean) {
    if (!running) return;
    const reaction = Math.max(0, Date.now() - targetBorn);
    setShots((old) => [...old, { hit, reaction_ms: hit ? reaction : 0, x: target.x, y: target.y, at_ms: 30000 - seconds }]);
    moveTarget();
  }

  async function finishSession() {
    if (saving || report) return;
    setSaving(true);
    const payload = { mode: "QUICKDRAW", duration_seconds: 30, events: shots };
    try {
      const res = await fetch(`${API}/api/v1/sessions`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("The analysis service returned an error.");
      const data = await res.json();
      setReport(data);
      setView("report");
      await loadHistory();
    } catch {
      const localHits = shots.filter((s) => s.hit).length;
      const localAcc = shots.length ? Math.round(localHits / shots.length * 100) : 0;
      setError("Backend unavailable. Showing a local session summary; start the API to save sessions and unlock server-generated coaching.");
      setReport({
        id: Date.now(), accuracy: localAcc, avg_reaction_ms: localHits ? Math.round(shots.filter(s=>s.hit).reduce((a,s)=>a+s.reaction_ms,0)/localHits) : 0,
        hits: localHits, misses: shots.length-localHits, score: localHits*100, duration_seconds: 30,
        coaching: [{ title: "Connect your analysis engine", detail: "Your local game session was captured in this browser. Start the Python backend to store it and generate the full coaching report.", priority: "info" }],
        created_at: new Date().toISOString()
      });
      setView("report");
    } finally { setSaving(false); }
  }

  const best = useMemo(() => history.length ? Math.max(...history.map((s) => s.accuracy)) : 0, [history]);
  const average = useMemo(() => history.length ? Math.round(history.reduce((a,s)=>a+s.accuracy,0)/history.length) : 0, [history]);

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={(e)=>{e.preventDefault();setView("overview");}}>PLAY<span>TRACE</span></a>
        <div className="top-meta"><i /> PLAYER PERFORMANCE INTELLIGENCE</div>
        <button className="nav-button" onClick={()=>setView("overview")}>DASHBOARD ↗</button>
      </header>

      {view === "overview" && <>
        <section className="hero">
          <div>
            <p className="eyebrow">TECHREST / WOXHACK 2026 · PS 9.15</p>
            <h1>Know your game.<br/><em>Change your game.</em></h1>
            <p className="hero-copy">A practice arena that turns every shot into a signal. Train, uncover patterns, and get coaching grounded in what you actually did.</p>
            <button className="cta" onClick={startGame}>ENTER QUICKDRAW <span>↗</span></button>
            <p className="micro">30-SECOND AIM CHALLENGE · NO DOWNLOAD REQUIRED</p>
          </div>
          <div className="hero-panel">
            <div className="panel-top"><span>YOUR PLAYER SNAPSHOT</span><span className="live-pill">● READY</span></div>
            <div className="big-stat"><strong>{history.length}</strong><span>SESSIONS<br/>RECORDED</span></div>
            <div className="stat-pair">
              <div><strong>{history.length ? average + "%" : "—"}</strong><span>AVG. ACCURACY</span></div>
              <div><strong>{history.length ? best + "%" : "—"}</strong><span>PERSONAL BEST</span></div>
            </div>
            <div className="panel-foot"><span>INSIGHT ENGINE</span><span>{history.length ? "SESSION DATA FOUND" : "AWAITING FIRST SESSION"}</span></div>
          </div>
        </section>

        <section className="section-head"><div><p className="eyebrow">THE TRAINING LOOP</p><h2>From reflex to <em>reflection.</em></h2></div><span className="section-note">01 — 03</span></section>
        <section className="steps">
          <article><b>01</b><h3>Play</h3><p>Hit moving targets in a timed training round. Every hit, miss and reaction is recorded.</p></article>
          <article><b>02</b><h3>Decode</h3><p>PLAYTRACE calculates accuracy, response speed and recurring performance patterns.</p></article>
          <article><b>03</b><h3>Improve</h3><p>Get focused coaching that links each recommendation to your session evidence.</p></article>
        </section>

        <section className="history-section">
          <div className="section-head compact"><div><p className="eyebrow">YOUR DATA</p><h2>Recent sessions</h2></div><span className="section-note">{history.length} TOTAL</span></div>
          {history.length ? <div className="history-list">{history.slice(0,5).map((s)=><div className="history-row" key={s.id}><span className="history-mark">QD</span><div className="history-name"><b>QUICKDRAW</b><small>{new Date(s.created_at).toLocaleString()}</small></div><strong>{s.accuracy}%</strong><span>{s.avg_reaction_ms ? s.avg_reaction_ms+" ms" : "—"}</span></div>)}</div> : <div className="empty-state">No sessions yet. Your first run starts your player profile.</div>}
        </section>
      </>}

      {view === "game" && <section className="game-wrap">
        <div className="game-heading"><div><p className="eyebrow">TRAINING MODULE / 01</p><h1>QUICK<em>DRAW.</em></h1><p className="hero-copy">Click the targets as quickly and accurately as you can.</p></div><div className="timer-box"><span>TIME LEFT</span><strong>00:{String(seconds).padStart(2,"0")}</strong></div></div>
        <div className="game-stats"><div><span>SCORE</span><b>{hits*100}</b></div><div><span>HITS</span><b>{hits}</b></div><div><span>MISSES</span><b>{misses}</b></div><div><span>ACCURACY</span><b>{accuracy}%</b></div></div>
        <div className="arena" ref={area} onClick={()=>shoot(false)}>
          {running ? <button aria-label="Hit target" className="target" style={{left:`${target.x}%`,top:`${target.y}%`}} onClick={(e)=>{e.stopPropagation();shoot(true);}}><span/></button> : <div className="arena-overlay"><b>{seconds === 0 ? "ROUND COMPLETE" : "READY WHEN YOU ARE"}</b><span>{seconds === 0 ? "Preparing your session analysis…" : "Your 30-second round is ready."}</span></div>}
          <span className="arena-coord">QUICKDRAW / LIVE RANGE</span><span className="arena-hint">CLICK THE TARGET · AVOID EMPTY SHOTS</span>
        </div>
        {!running && seconds > 0 && <button className="cta" onClick={startGame}>START ROUND ↗</button>}
        {saving && <p className="micro">ANALYSING YOUR SESSION…</p>}
      </section>}

      {view === "report" && report && <section className="report-wrap">
        <p className="eyebrow">SESSION AUTOPSY / QUICKDRAW</p><h1>Here's what <em>happened.</em></h1>
        {error && <p className="notice">{error}</p>}
        <div className="report-grid">
          <div className="report-card primary"><span>ACCURACY</span><strong>{report.accuracy}%</strong><small>{report.hits} hits / {report.misses} misses</small></div>
          <div className="report-card"><span>REACTION TIME</span><strong>{report.avg_reaction_ms ? report.avg_reaction_ms+"<small> ms</small>" : "—"}</strong><small>Average successful hit</small></div>
          <div className="report-card"><span>SESSION SCORE</span><strong>{report.score}</strong><small>100 points per hit</small></div>
        </div>
        <div className="coach-card"><div className="coach-heading"><span className="coach-icon">✳</span><div><span>PLAYTRACE COACH</span><h2>Your next move.</h2></div></div>
          {report.coaching.map((c,i)=><div className="coach-tip" key={i}><span>0{i+1}</span><div><b>{c.title}</b><p>{c.detail}</p></div><small>{c.priority.toUpperCase()}</small></div>)}
        </div>
        <div className="report-actions"><button className="cta" onClick={startGame}>PLAY AGAIN ↗</button><button className="secondary" onClick={()=>setView("overview")}>BACK TO DASHBOARD</button></div>
      </section>}

      <footer className="footer"><span>TECHREST / PLAYTRACE</span><span>YOUR GAMEPLAY. DECODED.</span><span>WOXHACK 2026</span></footer>
    </main>
  );
}
