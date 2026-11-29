import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Clock3, Eye, Focus, Leaf, Lightbulb, Pause, Play, RotateCcw, Sparkles, Wind } from "lucide-react";

const games = [
  { id: "breath", title: "Breathing pace", description: "Settle into a steady rhythm with a short guided breathing cycle.", time: "2 min", icon: Wind, tone: "sage" },
  { id: "sort", title: "Thought sorter", description: "Separate what happened from what you feel and what you fear might happen.", time: "3 min", icon: Lightbulb, tone: "blue" },
  { id: "ground", title: "Five senses", description: "Bring your attention back to the room, one sense at a time.", time: "3 min", icon: Eye, tone: "clay" },
  { id: "focus", title: "Quiet minute", description: "Give one small thing your full attention, at your own pace.", time: "1–5 min", icon: Focus, tone: "blue" },
  { id: "wins", title: "Small wins", description: "Notice one thing you handled and what helped you do it.", time: "2 min", icon: Sparkles, tone: "sage" },
];

const senses = [
  { count: 5, sense: "See", prompt: "Name five things you can see. Look for details, shapes, or colors." },
  { count: 4, sense: "Feel", prompt: "Notice four things you can feel: your feet, the chair, or the air on your skin." },
  { count: 3, sense: "Hear", prompt: "Listen for three sounds, near or far." },
  { count: 2, sense: "Smell", prompt: "Notice two scents, or two things you like the smell of." },
  { count: 1, sense: "Taste", prompt: "Notice one taste, or take a slow sip of water." },
];

function GameButton({ children, onClick, secondary = false, disabled = false }) {
  return <button type="button" onClick={onClick} disabled={disabled} className={`nv-game-button ${secondary ? "is-secondary" : ""}`}>
    {children}
  </button>;
}

export default function WellnessArcade() {
  const [active, setActive] = useState(null);
  const [breathing, setBreathing] = useState(false);
  const [breathCount, setBreathCount] = useState(0);
  const [phaseSeconds, setPhaseSeconds] = useState(4);
  const [phase, setPhase] = useState("Breathe in");
  const [thoughtType, setThoughtType] = useState("");
  const [thought, setThought] = useState("");
  const [groundStep, setGroundStep] = useState(0);
  const [groundNotes, setGroundNotes] = useState(Array(5).fill(""));
  const [minutes, setMinutes] = useState(1);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [focusRunning, setFocusRunning] = useState(false);
  const [handled, setHandled] = useState("");
  const [helped, setHelped] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!breathing) return undefined;
    const timer = window.setInterval(() => {
      setPhaseSeconds((remaining) => {
        if (remaining > 1) return remaining - 1;
        setPhase((current) => {
          if (current === "Breathe in") return "Breathe out";
          setBreathCount((count) => count + 1);
          return "Breathe in";
        });
        return phase === "Breathe in" ? 6 : 4;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [breathing, phase]);

  useEffect(() => {
    if (!focusRunning) return undefined;
    const timer = window.setInterval(() => setSecondsLeft((remaining) => {
      if (remaining <= 1) { setFocusRunning(false); return 0; }
      return remaining - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [focusRunning]);

  const openGame = (id) => {
    setActive(id);
    setSaved(false);
    if (id === "focus") { setFocusRunning(false); setSecondsLeft(minutes * 60); }
  };
  const closeGame = () => { setActive(null); setBreathing(false); setFocusRunning(false); };
  const setFocusLength = (value) => { setMinutes(value); setSecondsLeft(value * 60); setFocusRunning(false); };

  return <main className="min-w-0 flex-1 nv-games-page">
    <header className="nv-games-header">
      <div>
        <p className="nv-games-overline">A pause in your day</p>
        <h1>{active ? games.find((game) => game.id === active)?.title : "Choose a short reset"}</h1>
        <p>{active ? "Go at your own pace. You can stop or leave whenever you like." : "Five simple activities to help you slow down and reset."}</p>
      </div>
      {active && <GameButton secondary onClick={closeGame}><ArrowLeft size={17} /> All activities</GameButton>}
    </header>

    {!active ? <section className="nv-games-grid" aria-label="Activities">
      {games.map(({ id, title, description, time, icon: Icon, tone }, index) => <article className={`nv-game-card tone-${tone}`} key={id}>
        <div className="nv-game-card-top"><span>0{index + 1}</span><span className="nv-game-time"><Clock3 size={14} />{time}</span></div>
        <div className="nv-game-icon"><Icon size={21} strokeWidth={1.7} /></div>
        <h2>{title}</h2><p>{description}</p>
        <GameButton onClick={() => openGame(id)}>Start activity <ArrowRight size={17} /></GameButton>
      </article>)}
    </section> : <section className="nv-game-stage">
      {active === "breath" && <div className="nv-game-panel">
        <p className="nv-game-step">A gentle rhythm</p><h2>{breathing ? phase : "Find a comfortable pace"}</h2>
        <p className="nv-game-instruction">Breathe in for four seconds, then out for six. Let the count guide you; there is no need to take a deep breath.</p>
        <div className="nv-breath-count" aria-live="polite"><span>{breathing ? phaseSeconds : "4 / 6"}</span><small>{breathing ? "seconds" : "in / out"}</small></div>
        <p className="nv-game-note">{breathCount} {breathCount === 1 ? "cycle" : "cycles"} completed</p>
        <GameButton onClick={() => { setBreathing(!breathing); if (!breathing) { setPhase("Breathe in"); setPhaseSeconds(4); } }}>{breathing ? <><Pause size={17} /> Pause breathing</> : <><Play size={17} /> Begin breathing</>}</GameButton>
      </div>}

      {active === "sort" && <div className="nv-game-panel nv-game-panel-wide">
        <p className="nv-game-step">Name what is here</p><h2>What kind of thought is it?</h2>
        <p className="nv-game-instruction">Choose a starting point, then write the thought in your own words. You can leave it unfinished.</p>
        <div className="nv-choice-row">{[["fact", "Something that happened"], ["feeling", "A feeling"], ["prediction", "A prediction"]].map(([id, label]) => <button key={id} type="button" aria-pressed={thoughtType === id} className={`nv-choice ${thoughtType === id ? "is-selected" : ""}`} onClick={() => setThoughtType(id)}>{thoughtType === id && <Check size={15} />}{label}</button>)}</div>
        <label className="nv-game-label" htmlFor="thought-note">A few words about it</label><textarea id="thought-note" rows="4" value={thought} onChange={(event) => setThought(event.target.value)} placeholder="For example: I felt tense after that conversation…" />
        <div className="nv-game-reflection"><Leaf size={18} /><p>{thoughtType === "fact" ? "What do you know for sure, and what is still uncertain?" : thoughtType === "feeling" ? "Can you name the feeling without judging yourself for having it?" : thoughtType === "prediction" ? "What is another outcome that could also happen?" : "When you are ready, choose a type of thought to get a gentle prompt."}</p></div>
      </div>}

      {active === "ground" && <div className="nv-game-panel nv-game-panel-wide">
        <p className="nv-game-step">Sense {groundStep + 1} of 5</p><div className="nv-game-progress"><span style={{ width: `${((groundStep + 1) / 5) * 100}%` }} /></div>
        <h2>{senses[groundStep].count} things to {senses[groundStep].sense.toLowerCase()}</h2><p className="nv-game-instruction">{senses[groundStep].prompt}</p>
        <label className="nv-game-label" htmlFor="ground-note">What did you notice? <span>Optional</span></label><textarea id="ground-note" rows="3" value={groundNotes[groundStep]} onChange={(event) => setGroundNotes((notes) => notes.map((note, index) => index === groundStep ? event.target.value : note))} placeholder="Write a word or two, or just notice it quietly." />
        <div className="nv-game-actions"><GameButton secondary disabled={groundStep === 0} onClick={() => setGroundStep((step) => step - 1)}><ArrowLeft size={17} /> Previous</GameButton><GameButton onClick={() => groundStep === 4 ? setActive(null) : setGroundStep((step) => step + 1)}>{groundStep === 4 ? "Finish" : "Next sense"} <ArrowRight size={17} /></GameButton></div>
      </div>}

      {active === "focus" && <div className="nv-game-panel">
        <p className="nv-game-step">One thing at a time</p><h2>Choose a quiet minute</h2><p className="nv-game-instruction">Pick a length, then give your attention to one ordinary thing nearby. When your mind wanders, gently return to it.</p>
        <div className="nv-choice-row nv-duration-row">{[1, 3, 5].map((value) => <button key={value} type="button" aria-pressed={minutes === value} className={`nv-choice ${minutes === value ? "is-selected" : ""}`} onClick={() => setFocusLength(value)}>{value} min</button>)}</div>
        <div className="nv-focus-clock" aria-live="polite">{String(Math.floor(secondsLeft / 60)).padStart(2, "0")}:{String(secondsLeft % 60).padStart(2, "0")}</div>
        {secondsLeft === 0 && <p className="nv-game-reflection"><Check size={18} /> Your quiet minute is complete. Take one last easy breath.</p>}
        <div className="nv-game-actions"><GameButton onClick={() => setFocusRunning(!focusRunning)}>{focusRunning ? <><Pause size={17} /> Pause</> : <><Play size={17} /> {secondsLeft === minutes * 60 ? "Start" : secondsLeft === 0 ? "Start again" : "Resume"}</>}</GameButton><GameButton secondary onClick={() => { setFocusRunning(false); setSecondsLeft(minutes * 60); }}><RotateCcw size={16} /> Reset</GameButton></div>
      </div>}

      {active === "wins" && <div className="nv-game-panel nv-game-panel-wide">
        <p className="nv-game-step">Give yourself credit</p><h2>What went a little better?</h2><p className="nv-game-instruction">Small counts. This note stays in this activity and is not added to your journal.</p>
        <label className="nv-game-label" htmlFor="win-note">One thing I handled</label><textarea id="win-note" rows="3" value={handled} onChange={(event) => { setHandled(event.target.value); setSaved(false); }} placeholder="It can be as simple as getting started." />
        <label className="nv-game-label" htmlFor="help-note">Something that helped</label><textarea id="help-note" rows="3" value={helped} onChange={(event) => { setHelped(event.target.value); setSaved(false); }} placeholder="A person, a pause, or a small choice…" />
        {saved ? <p className="nv-game-reflection"><Check size={18} /> Kept here for this visit. You can take the thought with you.</p> : <GameButton disabled={!handled.trim() && !helped.trim()} onClick={() => setSaved(true)}>Keep this thought <Check size={17} /></GameButton>}
      </div>}
    </section>}
  </main>;
}
