import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocalState } from './instinct-shim';
import { MathText } from './mathtext';
import { AnswerArea } from './inputs';
import { VisualView } from './visuals';
import { Q, Skill } from './types';
import { Model, Pick, SKILLS, TARGET, Verdict, checkAnswer, chooseNext, makeQuestion, makeRng, mulForLevel, newModel, pCorrect, practicePick, record, skillAvailable, withMul, evidence, hasPass, missingPrereqs, passCount, questionIdentity, REQUIRED_CORRECT, activeCatchUp } from './engine';

const KIND: Record<string, string> = { new: 'New', easier: 'Easier', foundation: 'Basics', review: 'Review', practice: 'Practice', frontier: '' };
const INITIAL: Model = newModel();
const rnd = () => Math.floor(Math.random() * 2 ** 31);

interface Live { pick: Pick; q: Q; passQuestion: Q; seed: number; phase: 'ask' | 'done'; verdict?: Verdict; correct?: boolean; skipped?: boolean; mc: number | null; input: string; usedGuide: boolean; delta?: number; msg?: string; shake: number; praise: string; pPred: number }

const fq = (pick: Pick, q: Q) => `${pick.skill.id}|${q.prompt}`;
// Answer feedback shows the unit too: currency symbols prefix, other units suffix.
const withUnit = (disp: string, unit?: string): string => (unit ? (/^[£$€₱¥₹₩]$/.test(unit) ? unit + disp : disp + ' ' + unit) : disp);

function fresh(model: Model, force?: Skill): Live {
  const seen = new Set(model.rq ?? []);
  let seed = rnd();
  let pick = force ? practicePick(model, force, makeRng(seed ^ 0x9e3779b9)) : chooseNext(model, makeRng(seed ^ 0x9e3779b9));
  let q = makeQuestion(pick, seed);
  for (let tries = 0; (seen.has(fq(pick, q)) || (!hasPass(model,pick.skill.id) && evidence(model,pick.skill.id).includes(questionIdentity(q)))) && tries < 14; tries++) {
    seed = rnd();
    pick = force ? practicePick(model, force, makeRng(seed ^ 0x9e3779b9)) : chooseNext(model, makeRng(seed ^ 0x9e3779b9));
    q = makeQuestion(pick, seed);
  }
  const passQuestion = q;
  q = { ...q, prompt: q.prompt.replace(/\s*[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]+/gu, '').replace(/\s+([.?,])/g, '$1').replace(/\(\)/g, '') };
  const pPred = pCorrect(pick.kind === 'new' ? model.g : (model.skills[pick.skill.id]?.t ?? model.g), pick.level);
  return { pick, q, passQuestion, seed, phase: 'ask', mc: null, input: '', usedGuide: false, shake: 0, praise: '', pPred };
}


function Gauge({ value }: { value: number }) {
  const x = (v: number) => 4 + (v / 10) * 112;
  return (
    <svg viewBox="0 0 120 22" className="mq-gauge" aria-hidden>
      <line x1="4" y1="14" x2="116" y2="14" stroke="currentColor" strokeWidth="1" />
      {Array.from({ length: 11 }, (_, i) => <line key={i} x1={x(i)} x2={x(i)} y1={14} y2={i % 5 === 0 ? 7 : 10} stroke="currentColor" strokeWidth="1" />)}
      <path d={`M ${x(value)} 15 l -4 7 h 8 z`} fill="#b8381c" />
    </svg>
  );
}

function Spark({ data }: { data: number[] }) {
  if (data.length < 2) return <p className="mq-muted">No data yet.</p>;
  data = data.map(dl); const W = 300, H = 70, lo = Math.min(...data) - 0.3, hi = Math.max(...data) + 0.3;
  const pts = data.map((d, i) => `${(i / (data.length - 1)) * W},${H - ((d - lo) / (hi - lo)) * (H - 8) - 4}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mq-spark" preserveAspectRatio="none" aria-label="Level over time">
      <defs><linearGradient id="mqsp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7c7cf8" stopOpacity=".35" /><stop offset="1" stopColor="#7c7cf8" stopOpacity="0" /></linearGradient></defs>
      <polygon points={`0,${H} ${pts} ${W},${H}`} fill="url(#mqsp)" />
      <polyline points={pts} fill="none" stroke="#5b5bf0" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function MapView({ model, onClose, onReset }: { model: Model; onClose: () => void; onReset: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const topics = useMemo(() => { const m: Record<string, typeof SKILLS> = {}; SKILLS.forEach(s => { (m[s.topic] ||= []).push(s); }); return Object.entries(m); }, []);
  const total = model.idx, correct = Object.values(model.skills).reduce((a, s) => a + s.c, 0);
  return (
    <div className="mq-overlay" role="dialog" aria-label="Your progress">
      <div className="mq-sheet">
        <div className="mq-sheet-head"><h2>Progress</h2><button type="button" className="mq-x" onClick={onClose} aria-label="Close">✕</button></div>
        <div className="mq-stats">
          <div><b>{dl(model.g).toFixed(1)}</b><span>level</span></div>
          <div><b>{total}</b><span>answered</span></div>
          <div><b>{total ? Math.round((correct / total) * 100) : 0}%</b><span>correct</span></div>
          <div><b>{model.best}</b><span>best streak</span></div>
        </div>
        <Spark data={model.hist} />
        {activeCatchUp(model) && <p className="mq-muted">Catch-up keeps your level steady until you pass {activeCatchUp(model)!.name}. New answers still go in your history.</p>}
        <p className="mq-muted">Five different correct answers in normal play, without opening the guide, pass a skill. Previous totals are kept, but don't say whether the guide was used.</p>
        {topics.map(([topic, list]) => (
          <section key={topic} className="mq-topic">
            <h3>{topic}</h3>
            {list.map(s => {
              const st = model.skills[s.id];
              const seen = !!st && st.n > 0;
              return (
                <div key={s.id} className={'mq-skill' + (seen ? '' : ' is-new')}>
                  <div className="mq-skill-top"><span>{s.name} <small className="mq-muted">{tier(s)}</small></span><span className="mq-muted">{hasPass(model,s.id) ? 'Passed' : !skillAvailable(model,s) ? 'Locked' : `${passCount(model,s.id)}/${REQUIRED_CORRECT} to pass`}</span></div>
                  {missingPrereqs(model,s).length > 0 && <small className="mq-muted">Pass first: {missingPrereqs(model,s).map(p=>p.name).join(', ')}</small>}
                  {seen && <small className="mq-muted">{st.c}/{st.n} right overall</small>}
                  <div className="mq-track"><i className="mq-band" style={{ left: `${((s.lo - 1) / (MAXG - 1)) * 100}%`, width: `${((s.hi - s.lo) / (MAXG - 1)) * 100}%` }} />{seen && <i className="mq-fill" style={{ width: `${Math.min(100, ((st.t - 1) / (MAXG - 1)) * 100)}%` }} />}</div>
                </div>
              );
            })}
          </section>
        ))}
        <div className="mq-reset">{confirm ? <><span>Erase all progress?</span><button type="button" className="mq-btn mq-danger" onClick={() => { onReset(); setConfirm(false); }}>Yes, reset</button><button type="button" className="mq-btn mq-ghost" onClick={() => setConfirm(false)}>Cancel</button></> : <button type="button" className="mq-btn mq-ghost" onClick={() => setConfirm(true)}>Reset progress</button>}</div>
      </div>
    </div>
  );
}

const MAXG = 16;
const dl = (g: number) => Math.max(0, Math.min(10, ((g - 1) / (MAXG - 1)) * 10));
const tier = (s: { lo: number; hi: number }) => { const m = (s.lo + s.hi) / 2; return m < 7 ? 'Foundation' : m < 10.75 ? 'Pre-university' : m < 13.75 ? 'Undergraduate' : 'Graduate'; };


const BANDS = [
  { name: 'Foundation', from: 0, to: 4, text: 'Number, fractions, ratio, algebra, geometry and data.' },
  { name: 'Pre-university', from: 4, to: 6.5, text: 'Calculus, trigonometry, logarithms, sequences and vectors.' },
  { name: 'Undergraduate', from: 6.5, to: 8.5, text: 'Linear algebra, analysis, differential equations, number theory, probability.' },
  { name: 'Graduate', from: 8.5, to: 10, text: 'Harder exact-answer problems: Fourier and Laplace transforms, residues, group theory.' },
];
function LevelMenu({ value, onClose, onProgress, onStudy }: { value: number; onClose: () => void; onProgress: () => void; onStudy: () => void }) {
  const here = BANDS.findIndex(b => value < b.to) < 0 ? 3 : BANDS.findIndex(b => value < b.to);
  return (
    <>
      <div className="mq-lvscrim" onClick={onClose} />
      <div className="mq-lvmenu" role="dialog" aria-label="What the levels mean">
        <div className="mq-lvhead"><b>Level {value.toFixed(1)}</b><span>on a scale of 0 to 10</span></div>
        <div className="mq-lvbar">
          {BANDS.map((b, i) => <i key={b.name} className={i === here ? 'on' : ''} style={{ flex: b.to - b.from }} />)}
          <em style={{ left: `${(value / 10) * 100}%` }} />
        </div>
        <ul>
          {BANDS.map((b, i) => (
            <li key={b.name} className={i === here ? 'on' : ''}>
              <div><b>{b.name}</b><span>{b.from} to {b.to}</span></div>
              <p>{b.text}</p>
            </li>
          ))}
        </ul>
        <button type="button" className="mq-lvmore" onClick={onProgress}>See progress</button>
        <button type="button" className="mq-lvmore" onClick={onStudy}>Study list</button>
      </div>
    </>
  );
}

type StudyRow = { s: Skill; acc: number };
function studyRows(model: Model): StudyRow[] {
  const rr = model.rr ?? [];
  return SKILLS.filter(s => s.lo <= model.g && model.g <= s.hi && skillAvailable(model, s))
    .map(s => {
      const st = model.skills[s.id];
      if (!st || st.n === 0) return null;
      const rec = rr.filter(e => e.i === s.id).map(e => e.o);
      let acc: number;
      if (rec.length >= 2) {
        let wsum = 0, sum = 0;
        rec.forEach((o, k) => { const w = k + 1; wsum += w; sum += w * o; }); // recent answers count more
        acc = sum / wsum;
      } else acc = st.c / st.n;
      return { s, acc };
    })
    .filter((x): x is StudyRow => !!x)
    .sort((a, b) => a.acc - b.acc)
    .slice(0, 4);
}

function StudyList({ model, onClose, onPractice }: { model: Model; onClose: () => void; onPractice: (id: string) => void }) {
  const rows = studyRows(model);
  return (
    <div className="mq-overlay" role="dialog" aria-label="Study list">
      <div className="mq-sheet">
        <div className="mq-sheet-head"><h2>Study list</h2><button type="button" className="mq-x" onClick={onClose} aria-label="Close">✕</button></div>
        <p className="mq-study-intro">The topics you're finding hardest at your current level ({dl(model.g).toFixed(1)}), from your recent answers.</p>
        {rows.length === 0 && <p className="mq-muted">Answer a few questions at your current level and your study list will appear here.</p>}
        {rows.map(({ s, acc }) => (
          <div key={s.id} className="mq-study-card">
            <div className="mq-study-top"><span>{s.name} <small className="mq-muted">{s.topic}</small></span></div>
            <div className={`mq-study-tag mq-tag-${acc < 0.4 ? "work" : acc < 0.6 ? "patchy" : "near"}`}>{acc < 0.4 ? "Needs work" : acc < 0.6 ? "Patchy" : "Nearly there"}</div>
            <div className="mq-study-meta"><button type="button" className="mq-btn mq-primary mq-study-go" onClick={() => onPractice(s.id)}>Practice</button></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function App() {
  const [model, setModel, saved] = useLocalState<Model>('mq.model.v1', INITIAL);
  const [live, setLive] = useState<Live | null>(null);
  const [guide, setGuide] = useState(false);
  const [showSol, setShowSol] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [studyOpen, setStudyOpen] = useState(false);
  const [lvOpen, setLvOpen] = useState(false);
  // Android system back: while a sheet or menu is open, back must close it
  // instead of leaving the app. We push one history entry when the first
  // overlay opens; a popstate (system back) closes every overlay, and closing
  // an overlay any other way consumes the entry so back exits normally.
  const overlayPushed = useRef(false);
  useEffect(() => {
    const onPop = () => {
      if (!overlayPushed.current) return;
      overlayPushed.current = false;
      setMapOpen(false); setStudyOpen(false); setLvOpen(false);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  useEffect(() => {
    if ((mapOpen || studyOpen || lvOpen) && !overlayPushed.current) {
      overlayPushed.current = true;
      history.pushState({ mqOverlay: true }, '');
    }
  }, [mapOpen, studyOpen, lvOpen]);
  const closeOverlays = useCallback(() => {
    if (overlayPushed.current) {
      overlayPushed.current = false;
      history.back(); // consume the pushed entry; the popstate handler no-ops
    }
    setMapOpen(false); setStudyOpen(false); setLvOpen(false);
  }, []);
  const [installEv, setInstallEv] = useState<any>(null);
  useEffect(() => {
    const on = (e: any) => { e.preventDefault(); setInstallEv(e); };
    const done = () => setInstallEv(null);
    window.addEventListener('beforeinstallprompt', on); window.addEventListener('appinstalled', done);
    return () => { window.removeEventListener('beforeinstallprompt', on); window.removeEventListener('appinstalled', done); };
  }, []);
  const install = async () => { if (!installEv) return; installEv.prompt(); try { await installEv.userChoice; } catch { /* ignore */ } setInstallEv(null); };
  const [toast, setToast] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [dispG, setDispG] = useState(3);
  const doneAt = useRef(0);

  useEffect(() => { if (saved.ready && !live) { setLive(fresh(model)); } }, [saved.ready]); // eslint-disable-line
  useEffect(() => { // animate the shown level toward the model
    let raf = 0; const tick = () => { setDispG(d => { const diff = model.g - d; if (Math.abs(diff) < 0.01) return model.g; raf = requestAnimationFrame(tick); return d + diff * 0.12; }); };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [model.g]);
  useEffect(() => { if (!live) return; const top = () => { window.scrollTo(0, 0); document.documentElement.scrollTop = 0; document.body.scrollTop = 0; rootRef.current?.scrollIntoView({ block: 'start' }); }; top(); const t = setTimeout(top, 60); return () => clearTimeout(t); }, [live?.seed]);
  useEffect(() => { if (live?.phase === 'ask') inputRef.current?.focus({ preventScroll: true }); }, [live?.seed, live?.phase]);

  const finish = useCallback((correct: boolean, skipped: boolean, verdict?: Verdict) => {
    setLive(l => {
      if (!l || l.phase === 'done') return l;
      doneAt.current = Date.now();
      const { next, delta } = record(model, l.pick, correct, l.usedGuide, l.passQuestion);
      next.rq = [...(model.rq ?? []).slice(-39), fq(l.pick, l.q)];
      if (saved.ready) setModel(next);
      const praise = correct ? 'Correct' : 'Incorrect';
      if (activeCatchUp(model) && !activeCatchUp(next)) setToast('Catch-up complete');
      else if (hasPass(next,l.pick.skill.id) && !hasPass(model,l.pick.skill.id)) setToast(`${l.pick.skill.name}: passed`);
      else if (correct && Math.floor(dl(next.g)) > Math.floor(dl(model.g))) setToast(`Level ${Math.floor(dl(next.g))}`);
      else if (correct && next.streak > 0 && next.streak % 5 === 0) setToast(`${next.streak} in a row`);
      else setToast(null);
      return { ...l, phase: 'done', correct, skipped, verdict, delta, praise, levelHeld: !!activeCatchUp(model) };
    });
    setShowSol(false);
  }, [model, saved.ready, setModel]);

  const submit = useCallback(() => {
    if (!live || live.phase !== 'ask') return;
    const v = checkAnswer(live.q, live.input, live.mc ?? undefined);
    if (live.q.kind === 'mc' && live.mc === null) { setLive({ ...live, msg: 'Choose an option.', shake: live.shake + 1 }); return; }
    if (v.status === 'retry') { setLive({ ...live, msg: v.msg, shake: live.shake + 1 }); return; }
    finish(v.status === 'correct', false, v);
  }, [live, finish]);

  const next = useCallback(() => {
    setGuide(false); setShowSol(false); setToast(null);
    setLive(fresh(model));
    cardRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [model]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Enter' && !e.repeat && live?.phase === 'done' && !mapOpen && Date.now() - doneAt.current > 700 && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); next(); } };
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h);
  }, [live?.phase, next, mapOpen]);

  if (!saved.ready || !live) return <div className="mq-root" ref={rootRef}><div className="mq-loading"><span className="mq-dot" /><span className="mq-dot" /><span className="mq-dot" /></div></div>;

  const { q, pick } = live;
  const done = live.phase === 'done';
  const pPred = live.pPred;
  const solved = done && live.correct;
  const goal = activeCatchUp(model);
  const total = model.idx;
  return (
    <div className="mq-root" ref={rootRef}>
      <header className="mq-top">
        <div className="mq-brand"><div><b>Ascent</b></div></div>
        <div className="mq-top-right">
          <div className={'mq-streak' + (model.streak >= 3 ? ' is-hot' : '')} title="Correct in a row"><small>Streak</small><b>{model.streak}</b></div>
          <button type="button" className="mq-ringbtn" onClick={() => (lvOpen ? closeOverlays() : setLvOpen(true))} aria-label="What the levels mean" aria-expanded={lvOpen}><span className="mq-lv"><small>Level</small><b>{dl(dispG).toFixed(1)}</b></span><Gauge value={dl(dispG)} /></button>
          {lvOpen && <LevelMenu value={dl(dispG)} onClose={closeOverlays} onProgress={() => { setLvOpen(false); setMapOpen(true); }} onStudy={() => { setLvOpen(false); setStudyOpen(true); }} />}
        </div>
      </header>
      {installEv && <div className="mq-installbar"><button type="button" className="mq-install" onClick={install}>Install app</button></div>}

      <main className="mq-main">
        <div className="mq-meta">
          <span className="mq-chip">{pick.skill.topic}</span>
          <span className="mq-chip mq-chip-soft">{pick.skill.name}</span>
          <span className="mq-grow" />
          <span className="mq-num">No. {total + (done ? 0 : 1)}</span>
        </div>
        <div className="mq-meta mq-meta2">
          <span className="mq-tag mq-tier">{tier(pick.skill)}</span>
          <span className="mq-tag">{live.q.calc ? 'Calculator' : 'No calculator'}</span>
          {!hasPass(model,pick.skill.id) && pick.kind !== 'practice' && <span className="mq-tag">{passCount(model,pick.skill.id)}/{REQUIRED_CORRECT} to pass</span>}
          {goal ? <span className="mq-tag">Catch-up</span> : KIND[pick.kind] && <span className="mq-tag">{KIND[pick.kind]}</span>}
        </div>

        <div key={live.seed} ref={cardRef} className={'mq-card mq-enter' + (done ? (solved ? ' is-right' : ' is-wrong') : '')}>
          
          <h1 className="mq-prompt"><MathText text={q.prompt} /></h1>
          {q.visual && <div className="mq-visual"><VisualView v={q.visual} /></div>}
          {q.note && <p className="mq-note">{q.note}</p>}

          {q.kind === 'mc' ? (
            <div className="mq-choices" role="radiogroup">
              {q.choices!.map((c, i) => {
                const picked = live.mc === i, isAns = i === q.ans;
                return <button key={i} type="button" role="radio" aria-checked={picked} disabled={done} className={'mq-choice' + (picked ? ' is-picked' : '') + (done && isAns ? ' is-ans' : '') + (done && picked && !isAns ? ' is-bad' : '')} onClick={() => setLive({ ...live, mc: i, msg: undefined })}><MathText text={c} /></button>;
              })}
            </div>
          ) : (
            <div className={live.shake ? 'mq-shake' : undefined} key={'s' + live.shake}><AnswerArea q={q} value={live.input} disabled={done} inputRef={inputRef} onSubmit={submit} onChange={v => setLive(l => l ? { ...l, input: v, msg: undefined } : l)} /></div>
          )}
          {live.msg && !done && <p className="mq-msg" role="status">{live.msg}</p>}

          {!done && (
            <div className="mq-actions">
              <button type="button" className="mq-btn mq-primary" onClick={submit}>Check answer</button>
              <button type="button" className="mq-btn mq-ghost" onClick={() => finish(false, true)}>Skip</button>
            </div>
          )}

          {done && (
            <div className={'mq-feedback ' + (solved ? 'is-right' : 'is-wrong')} role="status">
              {solved && <div className="mq-confetti" hidden aria-hidden>{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ ['--a' as string]: `${(i / 16) * 360}deg`, ['--d' as string]: `${40 + (i % 4) * 14}px`, background: ['#7c7cf8', '#f59e0b', '#12b76a', '#f472b6'][i % 4] }} />)}</div>}
              <div className="mq-fb-head">
                
                <div>
                  <b>{live.skipped ? 'Skipped' : live.praise}</b>
                  {!solved && <div className="mq-ans">Answer: <MathText text={withUnit(q.disp, q.unit)} className="mq-ansv" /></div>}
                  {live.delta !== undefined && <small className="mq-delta">{live.levelHeld ? 'Level held during catch-up' : `Level ${live.delta >= 0 ? '+' : '−'}${Math.abs((live.delta * 10) / (MAXG - 1)).toFixed(2)}`}</small>}
                </div>
              </div>
              {(!solved || showSol) ? (
                <ol className="mq-sol">{q.steps.map((s, i) => <li key={i}><MathText text={s} /></li>)}</ol>
              ) : <button type="button" className="mq-link" onClick={() => setShowSol(true)}>Show working</button>}
              <button type="button" className="mq-btn mq-primary mq-next" onClick={next}>Next question <span aria-hidden>→</span></button>
            </div>
          )}
        </div>

        <div className={'mq-guide' + (guide ? ' is-open' : '')}>
          <button type="button" className="mq-guide-btn" aria-expanded={guide} onClick={() => { setGuide(g => !g); if (!done && !guide) setLive({ ...live, usedGuide: true }); }}>
            <span className="mq-guide-ic">?</span><span><b>Guide</b><small>{pick.skill.guide.title}</small></span><span className="mq-chev" aria-hidden>+</span>
          </button>
          <div className="mq-guide-body"><div>
            <ol>{pick.skill.guide.steps.map((s, i) => <li key={i}><MathText text={withMul(s, mulForLevel(pick.level))} /></li>)}</ol>
            {pick.skill.guide.tip && <p className="mq-tip"><b>Tip:</b> <MathText text={withMul(pick.skill.guide.tip, mulForLevel(pick.level))} /></p>}
            {live.usedGuide && !done && <p className="mq-muted">Guide used: this question won’t count toward the five needed to pass.</p>}
          </div></div>
        </div>
      </main>
      {toast && <div className="mq-toast" role="status" key={toast + total}>{toast}</div>}
      {studyOpen && <StudyList model={model} onClose={closeOverlays} onPractice={(id) => {
        const sk = SKILLS.find(x => x.id === id);
        if (!sk || !skillAvailable(model, sk)) return;
        closeOverlays(); setGuide(false); setShowSol(false); setToast(null);
        setLive(fresh(model, sk));
      }} />}
      {mapOpen && <MapView model={model} onClose={closeOverlays} onReset={() => { setModel(newModel()); closeOverlays(); setLive(fresh(newModel())); }} />}
    </div>
  );
}

