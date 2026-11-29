import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Compass,
  FileText,
  Trash2,
  BookOpen,
  Settings,
  LogOut,
  Menu,
  X,
  Sparkles,
  Wind,
  CheckCircle2,
  RefreshCw,
  ArrowLeft,
  Play,
  Award,
  Info,
  PartyPopper,
  HeartHandshake,
} from "lucide-react";
import api from "../services/api";
import toast from "react-hot-toast";

function WellnessArcade() {
  const [loading, setLoading] = useState(true);
  const [activeGame, setActiveGame] = useState(null); // null, 'breathing', 'quests', 'gratitude'
  const [gameLoading, setGameLoading] = useState(false);

  // Navigation & Menu States
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const mobileMenuRef = useRef(null);
  const [stats, setStats] = useState({ total_notes: 0, trash_notes: 0 });

  // Confetti Particles State (Self-contained, no external package needed)
  const [confettiParticles, setConfettiParticles] = useState([]);

  // Game 1: Breathing States
  const [breathState, setBreathState] = useState("Ready"); // Ready, Inhale, Hold, Exhale
  const [breathTimer, setBreathTimer] = useState(4);
  const isBreathingRef = useRef(false);

  // Game 2: SuperBetter Micro-Quests States
  const [quests, setQuests] = useState([
    { id: 1, title: "Take 5 slow, deep breaths away from screens", category: "Mental", completed: false },
    { id: 2, title: "Drink a full glass of water and stretch your shoulders", category: "Physical", completed: false },
    { id: 3, title: "Write down one thing you accomplished today", category: "Emotional", completed: false },
    { id: 4, title: "Send a kind message or text to a friend or ally", category: "Social", completed: false },
  ]);
  const [showCelebrationModal, setShowCelebrationModal] = useState(false);
  const [celebrationData, setCelebrationData] = useState({
    title: "",
    message: "",
    quote: "",
  });

  // Game 3: Gratitude Scavenger Hunt States
  const [gratitudeIndex, setGratitudeIndex] = useState(0);
  const [groundingStep, setGroundingStep] = useState(0);
  const groundingSteps = [
    "Name five things you can see around you.",
    "Notice four things you can feel against your skin.",
    "Listen for three distinct sounds.",
    "Find two scents in the room or on your clothes.",
    "Notice one taste, or take one slow sip of water.",
  ];
  const gratitudePrompts = [
    "Find something within arm's reach that has a comforting texture. Touch it mindfully for 10 seconds.",
    "Look out a window or at the sky. Notice one detail you usually overlook.",
    "Find an item in your room that brings back a pleasant memory.",
    "Locate something yellow or blue nearby and think of why it stands out.",
    "Acknowledge one personal strength you showed this week.",
  ];

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    toast.success("Logged out successfully");
    navigate("/");
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target)) {
        setShowMobileMenu(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const response = await api.get("/dashboard");
        if (response.data && response.data.stats) {
          setStats(response.data.stats);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const selectGame = (gameId) => {
    if (gameLoading) return;
    setGameLoading(true);
    setActiveGame(null);

    setTimeout(() => {
      setActiveGame(gameId);
      setGameLoading(false);
    }, 600);
  };

  // Breathing Loop Controller
  useEffect(() => {
    let interval = null;
    if (activeGame === "breathing" && isBreathingRef.current) {
      interval = setInterval(() => {
        setBreathTimer((prev) => {
          if (prev <= 1) {
            if (breathState === "Inhale") {
              setBreathState("Hold");
              return 4;
            } else if (breathState === "Hold") {
              setBreathState("Exhale");
              return 4;
            } else {
              setBreathState("Inhale");
              return 4;
            }
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [activeGame, breathState]);

  const startBreathingSession = () => {
    isBreathingRef.current = true;
    setBreathState("Inhale");
    setBreathTimer(4);
    toast.success("Breathing session started");
  };

  const stopBreathingSession = () => {
    isBreathingRef.current = false;
    setBreathState("Ready");
    setBreathTimer(4);
  };

  // Custom Confetti Particle Burst & Celebration Trigger
  const triggerCelebration = (type = "quests") => {
    const particles = Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      x: (Math.random() - 0.5) * 600,
      y: (Math.random() - 0.5) * 500 - 100,
      color: ["#31463A", "#38bdf8", "#34d399", "#fbbf24", "#f472b6"][Math.floor(Math.random() * 5)],
      size: Math.random() * 10 + 6,
      rotate: Math.random() * 360,
    }));
    setConfettiParticles(particles);
    setTimeout(() => setConfettiParticles([]), 3000);

    if (type === "quests") {
      setCelebrationData({
        title: "All Quests Completed! 🎉",
        message: "You successfully completed all micro-resilience actions today. Small wins compound into profound inner strength. Remember that progress isn't about perfection—it's about showing up for yourself with patience and kindness.",
        quote: "“You are doing better than you think. Take a deep breath and carry this calm forward.”",
      });
    } else {
      setCelebrationData({
        title: "Mindful Awareness Unlocked! ✨",
        message: "By actively engaging with your immediate surroundings, you broke the loop of stress and grounded your mind in the present moment. Your environment holds quiet pockets of peace whenever you choose to notice them.",
        quote: "“The present moment is filled with joy and happiness. If you are attentive, you will see it.”",
      });
    }
    setShowCelebrationModal(true);
  };

  const toggleQuestCompletion = (id) => {
    setQuests((prev) => {
      const updated = prev.map((q) => (q.id === id ? { ...q, completed: !q.completed } : q));
      const newlyCompletedAll = updated.every((q) => q.completed);
      if (newlyCompletedAll) {
        setTimeout(() => triggerCelebration("quests"), 250);
      }
      return updated;
    });
    toast.success("Quest updated");
  };

  const completedCount = quests.filter((q) => q.completed).length;

  const nextGratitudePrompt = () => {
    setGratitudeIndex((prev) => (prev + 1) % gratitudePrompts.length);
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F2F0EA]">
        <div className="flex items-center gap-3 text-sm text-[#77716B]">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-[#31463A]" />
          <span>Opening wellness sanctuary...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F2F0EA] text-[#24342C] pb-24 relative overflow-hidden">
      {/* Confetti Explosion Burst */}
      {confettiParticles.map((p) => (
        <motion.div
          key={p.id}
          initial={{ opacity: 1, scale: 0, x: window.innerWidth / 2, y: window.innerHeight / 2 }}
          animate={{ opacity: 0, scale: 1, x: window.innerWidth / 2 + p.x, y: window.innerHeight / 2 + p.y, rotate: p.rotate + 360 }}
          transition={{ duration: 1.8, ease: "easeOut" }}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: "50%",
            zIndex: 99999,
            pointerEvents: "none",
          }}
        />
      ))}

      <div className="pointer-events-none fixed -left-40 -top-40 h-[420px] w-[420px] rounded-full bg-[#D9F5FF] blur-3xl opacity-60" />
      <div className="pointer-events-none fixed -bottom-40 -right-40 h-[420px] w-[420px] rounded-full bg-[#F0E5FF] blur-3xl opacity-60" />

      <div className="relative flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-[250px] shrink-0 border-r border-[#EAE6DE] bg-white/70 px-5 py-7 backdrop-blur-xl md:flex md:flex-col">
          <button onClick={() => navigate("/dashboard")} className="flex cursor-pointer items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#31463A] text-white shadow-sm">
              <FileText size={20} />
            </div>
            <span className="text-xl font-bold tracking-tight">Note<span className="text-[#31463A]">Vault</span></span>
          </button>

          <div className="mt-10 space-y-1.5">
            <button onClick={() => navigate("/dashboard")} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-[#77716B] hover:bg-[#F7F5F0]">
              <Compass size={18} /> Sanctuary Hub
            </button>
            <button onClick={() => navigate("/reflections")} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-[#77716B] hover:bg-[#F7F5F0]">
              <FileText size={18} /> Reflections Vault
            </button>
            <button onClick={() => navigate("/wellness-arcade")} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium bg-[#E8EEE0] text-[#50694A]">
              <Sparkles size={18} /> Wellness Arcade
            </button>
            <button onClick={() => navigate("/trash")} className="flex w-full cursor-pointer items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium text-[#77716B] hover:bg-[#F7F5F0]">
              <span className="flex items-center gap-3"><Trash2 size={18} /> Trash</span>
              <span className="text-xs text-[#AAA39A]">{stats.trash_notes}</span>
            </button>
            <button onClick={() => navigate("/resources")} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-[#77716B] hover:bg-[#F7F5F0]">
              <BookOpen size={18} /> Wellness Resources
            </button>
            <button onClick={() => navigate("/settings")} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-[#77716B] hover:bg-[#F7F5F0]">
              <Settings size={18} /> Settings
            </button>
            <button onClick={() => navigate("/about")} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-[#77716B] hover:bg-[#F7F5F0]">
              <Info size={18} /> About NoteVault
            </button>
          </div>

          <div className="mt-auto border-t border-[#EEEAE3] pt-5">
            <button onClick={handleLogout} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-[#A35A62] hover:bg-[#FFF0F1]">
              <LogOut size={18} /> Logout
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="min-w-0 flex-1 px-5 pt-5 md:px-10 md:py-8 xl:px-14">
          {/* Mobile top bar */}
          <div className="mb-6 flex items-center justify-between md:hidden" ref={mobileMenuRef}>
            <button onClick={() => navigate("/dashboard")} className="flex cursor-pointer items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#31463A] text-white">
                <FileText size={18} />
              </div>
              <span className="font-bold">Note<span className="text-[#31463A]">Vault</span></span>
            </button>
            <button onClick={() => setShowMobileMenu((prev) => !prev)} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#E8E3DB] bg-white text-[#625E59]">
              {showMobileMenu ? <X size={19} /> : <Menu size={19} />}
            </button>

            <AnimatePresence>
              {showMobileMenu && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="absolute left-4 right-4 top-16 z-50 rounded-3xl border border-[#E9E5DD] bg-white p-4 shadow-xl md:hidden">
                  <div className="space-y-2">
                    <button onClick={() => navigate("/dashboard")} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#77716B] hover:bg-[#F7F5F0]"><Compass size={18} /> Sanctuary Hub</button>
                    <button onClick={() => navigate("/reflections")} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#77716B] hover:bg-[#F7F5F0]"><FileText size={18} /> Reflections Vault</button>
                    <button onClick={() => navigate("/wellness-arcade")} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium bg-[#E8EEE0] text-[#50694A]"><Sparkles size={18} /> Wellness Arcade</button>
                    <button onClick={() => navigate("/trash")} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#77716B] hover:bg-[#F7F5F0]"><Trash2 size={18} /> Trash ({stats.trash_notes})</button>
                    <button onClick={() => navigate("/resources")} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#77716B] hover:bg-[#F7F5F0]"><BookOpen size={18} /> Wellness Resources</button>
                    <button onClick={() => navigate("/settings")} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#77716B] hover:bg-[#F7F5F0]"><Settings size={18} /> Settings</button>
                    <button onClick={() => navigate("/about")} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#77716B] hover:bg-[#F7F5F0]"><Info size={18} /> About NoteVault</button>
                    <button onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#A35A62] hover:bg-[#FFF0F1]"><LogOut size={18} /> Logout</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Header */}
          <header className="relative overflow-hidden rounded-[30px] bg-[#293b32] px-7 py-8 text-white shadow-[0_24px_60px_rgba(31,48,37,.16)] md:px-10 md:py-10">
            <div className="pointer-events-none absolute -right-12 -top-32 h-80 w-80 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-2 -top-24 h-64 w-64 rounded-full border border-white/10" />
            <div className="relative flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.22em] text-[#c8f169]"><Sparkles size={14} /> Interactive decompression · chapter 01</p>
                <h1 className="mt-4 text-4xl font-black tracking-[-.07em] md:text-6xl">Wellness <span className="font-serif font-medium italic text-[#c8f169]">Arcade</span></h1>
                <p className="mt-4 max-w-xl text-sm leading-6 text-white/65">Pick a small quest. Follow your own pace. Leave with one lighter thought.</p>
              </div>
              <div className="relative flex items-center gap-3 self-start rounded-2xl border border-white/10 bg-white/5 px-4 py-3 md:self-auto">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#c8f169] text-[#293b32]"><Compass size={19} /></span>
                <div><p className="text-[9px] font-bold uppercase tracking-[.17em] text-white/45">Your next move</p><p className="mt-1 text-xs font-semibold">Choose a trail</p></div>
                <span className="ml-3 rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-bold text-[#c8f169]">01 / 03</span>
              </div>
            </div>
          </header>

          {/* Main Area: Game Selector vs Active Game */}
          <div className="mt-8">
            {gameLoading ? (
              <div className="flex min-h-[350px] items-center justify-center rounded-[32px] border border-[#E7E2D9] bg-white/60">
                <div className="flex items-center gap-3 text-sm text-[#77716B]">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-[#31463A]" />
                  <span>Loading activity module...</span>
                </div>
              </div>
            ) : activeGame === null ? (
              <div className="mt-5 grid gap-5 md:grid-cols-3">
                {/* Game Card 1 */}
                <div className="group relative flex min-h-[310px] flex-col justify-between overflow-hidden rounded-[26px] border border-[#dce6d0] bg-[#f5f7ed] p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                  <div>
                    <div className="flex items-center justify-between"><span className="text-[10px] font-black uppercase tracking-[.19em] text-[#728460]">Trail 01</span><span className="rounded-full bg-white/70 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-[#728460]">2 min</span></div>
                    <div className="mt-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#dce8c9] text-[#536c43] shadow-sm"><Wind size={24} /></div>
                    <h2 className="mt-5 text-2xl font-black tracking-[-.045em] text-[#27362d]">Quiet Space Pod</h2>
                    <p className="mt-2 text-sm leading-6 text-[#687468]">A breathing rhythm to help you arrive in the present and soften physical tension.</p>
                  </div>
                  <button onClick={() => selectGame("breathing")} className="mt-7 flex cursor-pointer items-center justify-between rounded-xl bg-[#293b32] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#3c5545]">
                    <span className="flex items-center gap-2"><Play size={15} /> Launch trail</span><ArrowLeft className="rotate-180" size={15} />
                  </button>
                </div>

                {/* Game Card 2 */}
                <div className="group relative flex min-h-[310px] flex-col justify-between overflow-hidden rounded-[26px] border border-[#d9e5df] bg-[#eef4f0] p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                  <div>
                    <div className="flex items-center justify-between"><span className="text-[10px] font-black uppercase tracking-[.19em] text-[#587568]">Trail 02</span><span className="rounded-full bg-white/70 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-[#587568]">4 quests</span></div>
                    <div className="mt-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#d5e5dc] text-[#416758] shadow-sm"><Award size={24} /></div>
                    <h2 className="mt-5 text-2xl font-black tracking-[-.045em] text-[#27362d]">Micro-Resilience</h2>
                    <p className="mt-2 text-sm leading-6 text-[#687468]">Stack tiny actions into momentum. Choose what feels doable today.</p>
                  </div>
                  <button onClick={() => selectGame("quests")} className="mt-7 flex cursor-pointer items-center justify-between rounded-xl bg-[#293b32] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#3c5545]">
                    <span className="flex items-center gap-2"><Play size={15} /> Start quests</span><ArrowLeft className="rotate-180" size={15} />
                  </button>
                </div>

                {/* Game Card 3 */}
                <div className="group relative flex min-h-[310px] flex-col justify-between overflow-hidden rounded-[26px] border border-[#e9d9d3] bg-[#f8efeb] p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                  <div>
                    <div className="flex items-center justify-between"><span className="text-[10px] font-black uppercase tracking-[.19em] text-[#9a6b5b]">Trail 03</span><span className="rounded-full bg-white/70 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-[#9a6b5b]">5 prompts</span></div>
                    <div className="mt-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f0dcd2] text-[#a4654e] shadow-sm"><Sparkles size={24} /></div>
                    <h2 className="mt-5 text-2xl font-black tracking-[-.045em] text-[#27362d]">Notice the Good</h2>
                    <p className="mt-2 text-sm leading-6 text-[#687468]">A gentle scavenger hunt through your surroundings, one detail at a time.</p>
                  </div>
                  <button onClick={() => selectGame("gratitude")} className="mt-7 flex cursor-pointer items-center justify-between rounded-xl bg-[#293b32] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#3c5545]">
                    <span className="flex items-center gap-2"><Play size={15} /> Begin hunt</span><ArrowLeft className="rotate-180" size={15} />
                  </button>
                </div>
                <div className="group relative flex min-h-[310px] flex-col justify-between overflow-hidden rounded-[26px] border border-[#dfe3d5] bg-[#f5f6ef] p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                  <div><div className="flex items-center justify-between"><span className="text-[10px] font-black uppercase tracking-[.19em] text-[#647655]">Trail 04</span><span className="rounded-full bg-white/70 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-[#647655]">5 senses</span></div><div className="mt-7 text-3xl text-[#536c43]">05</div><h2 className="mt-5 text-2xl font-black tracking-[-.045em] text-[#27362d]">Come back to now</h2><p className="mt-2 text-sm leading-6 text-[#687468]">A guided 5–4–3–2–1 grounding exercise for moments when your thoughts feel loud.</p></div>
                  <button onClick={() => { setGroundingStep(0); selectGame("grounding"); }} className="mt-7 flex cursor-pointer items-center justify-between rounded-xl bg-[#293b32] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#3c5545]"><span className="flex items-center gap-2"><Play size={15} /> Start grounding</span><ArrowLeft className="rotate-180" size={15} /></button>
                </div>
              </div>
            ) : (
              /* Active Game Renderer */
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="rounded-[32px] border border-[#E7E2D9] bg-white p-7 shadow-sm md:p-10">
                <button onClick={() => { stopBreathingSession(); setActiveGame(null); }} className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#31463A] transition hover:opacity-80">
                  <ArrowLeft size={17} /> Back to Arcade
                </button>

                {/* GAME 1: BREATHING POD */}
                {activeGame === "breathing" && (
                  <div className="mt-8 flex flex-col items-center text-center">
                    <h2 className="text-2xl font-bold text-[#293B32]">Quiet Space Breathing Pod</h2>
                    <p className="mt-2 text-sm text-[#77716B]">Follow the rhythm of the circle. Inhale as it expands, hold, and exhale as it contracts.</p>

                    <div className="relative my-12 flex h-60 w-60 items-center justify-center rounded-full bg-[#E8EEE0]">
                      <motion.div
                        animate={{
                          scale: breathState === "Inhale" ? 1.35 : breathState === "Exhale" ? 0.85 : 1.1,
                          backgroundColor: breathState === "Inhale" ? "#31463A" : breathState === "Hold" ? "#A397F7" : "#B8AEF8",
                        }}
                        transition={{ duration: 4, ease: "easeInOut" }}
                        className="absolute h-40 w-40 rounded-full shadow-lg"
                      />
                      <div className="relative z-10 text-white">
                        <p className="text-xs font-semibold uppercase tracking-widest">{breathState}</p>
                        <p className="mt-1 text-3xl font-black">{breathState === "Ready" ? "-" : breathTimer}</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      {breathState === "Ready" ? (
                        <button onClick={startBreathingSession} className="cursor-pointer rounded-2xl bg-[#31463A] px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-[#405B49]">
                          Start Session
                        </button>
                      ) : (
                        <button onClick={stopBreathingSession} className="cursor-pointer rounded-2xl border border-[#E7E2D9] bg-white px-6 py-3.5 text-sm font-semibold text-[#77716B] hover:bg-[#F7F5F0]">
                          Stop Session
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* GAME 2: SUPERBETTER MICRO-QUESTS */}
                {activeGame === "quests" && (
                  <div className="mt-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <h2 className="text-2xl font-bold text-[#293B32]">Micro-Resilience Quests</h2>
                        <p className="mt-1 text-sm text-[#77716B]">Check off small actions to build psychological momentum and emotional energy.</p>
                      </div>
                      <span className="rounded-full bg-[#EAFBF7] px-4 py-1.5 text-xs font-semibold text-[#1B8062] w-fit">
                        {completedCount} / {quests.length} Completed
                      </span>
                    </div>

                    {/* TOP PROMINENT CELEBRATION BUTTON (GUARANTEED NO SCROLL NEEDED) */}
                    <div className="mt-6 flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#E8EEE0] to-[#EAFBF7] p-4 border border-[#D4CFF5]">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[#50694A]">Ready to celebrate?</p>
                        <p className="text-xs text-[#625E59]">Click anytime to test your reward and trigger confetti!</p>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => triggerCelebration("quests")}
                        className="flex cursor-pointer items-center gap-2 rounded-xl bg-[#31463A] px-4 py-2.5 text-xs font-bold text-white shadow-md hover:bg-[#405B49]"
                      >
                        <PartyPopper size={15} /> Celebrate Now 🎉
                      </motion.button>
                    </div>

                    <div className="mt-6 space-y-3">
                      {quests.map((quest) => (
                        <div key={quest.id} onClick={() => toggleQuestCompletion(quest.id)} className={`flex cursor-pointer items-center justify-between rounded-2xl border p-4 transition ${quest.completed ? "border-[#C7E9DF] bg-[#F4FBF9]" : "border-[#EFEAE2] bg-[#FAFAF7] hover:border-[#DCD5C9]"}`}>
                          <div className="flex items-center gap-3">
                            <div className={`flex h-6 w-6 items-center justify-center rounded-lg border transition ${quest.completed ? "border-[#1B8062] bg-[#1B8062] text-white" : "border-[#C4BFA6] bg-white"}`}>
                              {quest.completed && <CheckCircle2 size={16} />}
                            </div>
                            <span className={`text-sm font-medium ${quest.completed ? "text-[#77716B] line-through" : "text-[#293B32]"}`}>{quest.title}</span>
                          </div>
                          <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#77716B] border border-[#EFEAE2]">{quest.category}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* GAME 3: GRATITUDE SCAVENGER HUNT */}
                {activeGame === "gratitude" && (
                  <div className="mt-6 flex flex-col items-center text-center">
                    <h2 className="text-2xl font-bold text-[#293B32]">Gratitude Scavenger Hunt</h2>
                    <p className="mt-2 text-sm text-[#77716B]">Shift focus away from internal stress by grounding yourself in your immediate environment.</p>

                    <div className="my-8 w-full max-w-lg rounded-[28px] border border-[#F7BED5] bg-[#FFDDEB]/40 p-8 shadow-sm">
                      <p className="text-xs font-semibold uppercase tracking-widest text-[#A63D67]">Prompt Challenge ({gratitudeIndex + 1} of {gratitudePrompts.length})</p>
                      <p className="mt-4 text-lg font-medium leading-8 text-[#293B32]">{gratitudePrompts[gratitudeIndex]}</p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <button onClick={nextGratitudePrompt} className="flex cursor-pointer items-center gap-2 rounded-2xl border border-[#E7E2D9] bg-white px-6 py-3.5 text-sm font-semibold text-[#77716B] shadow-sm hover:bg-[#F7F5F0]">
                        <RefreshCw size={17} /> Next Challenge Prompt
                      </button>
                      <button onClick={() => triggerCelebration("gratitude")} className="flex cursor-pointer items-center gap-2 rounded-2xl bg-[#A63D67] px-7 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-[#94335A]">
                        <PartyPopper size={18} /> Complete Hunt & Celebrate 🎉
                      </button>
                    </div>
                  </div>
                )}
                {activeGame === "grounding" && (
                  <div className="mt-10 flex flex-col items-center text-center">
                    <p className="text-xs font-semibold uppercase tracking-widest text-[#647655]">Step {groundingStep + 1} of 5</p>
                    <div className="my-6 h-2 w-full max-w-md overflow-hidden rounded-full bg-[#e8e9e0]"><div className="h-full rounded-full bg-[#71845b] transition-all duration-500" style={{ width: `${(groundingStep / 5) * 100}%` }} /></div>
                    <h2 className="max-w-xl text-3xl font-bold tracking-tight text-[#293B32]">{groundingSteps[groundingStep]}</h2>
                    <p className="mt-3 text-sm text-[#77716B]">Take your time. There is no score and nothing to get right.</p>
                    <button onClick={() => groundingStep === groundingSteps.length - 1 ? triggerCelebration("gratitude") : setGroundingStep((step) => step + 1)} className="mt-8 rounded-xl bg-[#293b32] px-6 py-3 text-sm font-semibold text-white hover:bg-[#3c5545]">{groundingStep === groundingSteps.length - 1 ? "Finish exercise" : "Next step"}</button>
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </main>
      </div>

      {/* CELEBRATION MODAL WITH POSITIVE MESSAGE & ADVICE */}
      <AnimatePresence>
        {showCelebrationModal && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#3D3940]/50 p-4 backdrop-blur-sm" onClick={() => setShowCelebrationModal(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-[32px] bg-white p-8 text-center shadow-2xl">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#E8F8F5] text-[#116466] shadow-inner">
                <HeartHandshake size={32} />
              </div>

              <h2 className="mt-6 text-2xl font-bold text-[#293B32]">{celebrationData.title}</h2>
              
              <div className="mt-4 rounded-2xl bg-[#FAFAF8] p-5 border border-[#EFEAE2] text-left">
                <p className="text-xs font-bold uppercase tracking-wider text-[#116466] mb-1">Mindset Growth Advice</p>
                <p className="text-sm leading-relaxed text-[#625E59]">
                  {celebrationData.message}
                </p>
              </div>

              <p className="mt-4 text-xs italic text-[#8C857D]">{celebrationData.quote}</p>

              <div className="mt-7 flex gap-3">
                <button
                  onClick={() => {
                    setShowCelebrationModal(false);
                    setQuests(quests.map((q) => ({ ...q, completed: false })));
                  }}
                  className="flex-1 cursor-pointer rounded-2xl border border-[#E5E0D8] bg-white py-3 text-sm font-semibold text-[#77716B] hover:bg-[#F7F5F0]"
                >
                  Reset Quests
                </button>
                <button
                  onClick={() => setShowCelebrationModal(false)}
                  className="flex-1 cursor-pointer rounded-2xl bg-[#31463A] py-3 text-sm font-semibold text-white shadow-md hover:bg-[#405B49]"
                >
                  Continue Sanctuary
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default WellnessArcade;
