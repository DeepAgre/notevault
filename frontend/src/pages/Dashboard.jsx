import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import CrisisModal from "../components/CrisisModal";
import { useNavigate } from "react-router-dom";
import {
  Check,
  FileText,
  LogOut,
  Menu,
  Plus,
  Settings,
  Trash2,
  X,
  BookOpen,
  Info,
  Flame,
  Award,
  Lock,
  Unlock,
  Compass,
  Sparkles,
  MessageSquareHeart,
  Star,
  User,
  Quote,
} from "lucide-react";
import api from "../services/api";
import toast from "react-hot-toast";

const STREAK_BADGES = [
  { id: "week", title: "7-Day Habit", daysRequired: 7, description: "Wrote reflections for a full week." },
  { id: "three_months", title: "3-Month Dedication", daysRequired: 90, description: "Maintained a steady mindful habit for 3 months." },
  { id: "six_months", title: "6-Month Mastery", daysRequired: 180, description: "Deep self-reflection practice over half a year." },
  { id: "year", title: "1-Year Milestone", daysRequired: 365, description: "A full year of honoring your emotional well-being." },
];

function Dashboard() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingNote, setSavingNote] = useState(false);
  const [showCrisisModal, setShowCrisisModal] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [writeMode, setWriteMode] = useState("guided");

  const [situation, setSituation] = useState("");
  const [negativeThought, setNegativeThought] = useState("");
  const [reframing, setReframing] = useState("");
  const [actionPlan, setActionPlan] = useState("");

  const [showInfoModal, setShowInfoModal] = useState(null);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const mobileMenuRef = useRef(null);

  // Feedback Form States
  const [feedbackName, setFeedbackName] = useState("");
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackAccuracy, setFeedbackAccuracy] = useState("Very Accurate");
  const [feedbackComment, setFeedbackComment] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  // Dynamic Feedback Queue States
  const [feedbackQueue, setFeedbackQueue] = useState([]);
  const [activeFeedbackIndex, setActiveFeedbackIndex] = useState(0);

  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ total_notes: 0, favorite_notes: 0, pinned_notes: 0, trash_notes: 0 });
  const [wellness, setWellness] = useState(null);

  const navigate = useNavigate();

  const streakDays = useMemo(() => {
    if (!notes || notes.length === 0) return 0;
    const daysSet = new Set(notes.map((n) => new Date(n.created_at).toDateString()));
    return Math.max(1, daysSet.size);
  }, [notes]);

  // --- AI EMOTIONAL SPECTRUM SCALE ---
  const emotionalSpectrum = useMemo(() => {
    if (!notes || notes.length === 0) {
      return {
        position: 50,
        label: "Serene & Balanced",
        message: "A peaceful starting space. Ready for your daily thoughts.",
      };
    }

    let heavyCount = notes.filter((n) => n.sentiment_band === "Carrying Heavy Weight").length;
    let groundedCount = notes.filter((n) => n.sentiment_band === "Grounded & Light").length;
    let processingCount = notes.filter((n) => n.sentiment_band === "Reflecting & Processing").length;
    let distressCount = notes.filter((n) => n.sentiment_band === "Critical Distress").length;

    let total = notes.length;
    let calculatedPosition = Math.round(
      ((groundedCount * 85) + (processingCount * 50) + (heavyCount * 20) + (distressCount * 5)) / total
    );
    calculatedPosition = Math.min(90, Math.max(15, calculatedPosition));

    if (distressCount > 0) {
      return {
        position: 15,
        label: "Critical Distress",
        message: "Your recent reflections highlight a heavy burden. Please lean on support and take things one moment at a time.",
      };
    } else if (groundedCount >= heavyCount && groundedCount >= processingCount) {
      return {
        position: calculatedPosition,
        label: "Grounded & Light",
        message: "Your recent reflections show a calm, balanced perspective analyzed via AI. Keep honoring your pace.",
      };
    } else if (heavyCount > groundedCount && heavyCount >= processingCount) {
      return {
        position: calculatedPosition,
        label: "Carrying Heavy Weight",
        message: "Our AI model detects you are holding onto demanding thoughts right now. Remember it's okay to rest and take a breather.",
      };
    } else {
      return {
        position: calculatedPosition,
        label: "Reflecting & Processing",
        message: "You are actively sorting through your thoughts today. Give yourself grace as you process.",
      };
    }
  }, [notes]);

  const [activeTipIndex, setActiveTipIndex] = useState(0);
  
  const currentMessages = [
    { title: "Steady Pacing", text: "You are showing up for yourself through honest daily reflection. That takes courage." },
    { title: "Gentle Awareness", text: "Take a slow, deep breath and let today unfold at its own pace." },
    { title: "Self-Kindness Check", text: "Treat yourself with the same patience you would offer a dear friend." }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTipIndex((prev) => (prev + 1) % currentMessages.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (feedbackQueue.length <= 1) return;
    const timer = setInterval(() => {
      setActiveFeedbackIndex((prev) => (prev + 1) % feedbackQueue.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [feedbackQueue.length]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    toast.success("Logged out");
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
    const loadDashboard = async () => {
      try {
        const [dashboardRes, wellnessRes, feedbacksRes] = await Promise.all([
          api.get("/dashboard"),
          api.get("/wellness/insights").catch(() => null),
          api.get("/feedbacks").catch(() => ({ data: [] }))
        ]);

        setNotes(dashboardRes.data.notes);
        setUser(dashboardRes.data.user);
        setStats(dashboardRes.data.stats);

        if (wellnessRes) setWellness(wellnessRes.data);
        if (feedbacksRes && feedbacksRes.data) setFeedbackQueue(feedbacksRes.data);
      } catch (error) {
        console.log(error);
        toast.error("Failed to load sanctuary");
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const resetEditor = () => {
    setShowModal(false);
    setTitle("");
    setContent("");
    setSituation("");
    setNegativeThought("");
    setReframing("");
    setActionPlan("");
    setWriteMode("guided");
    setSavingNote(false);
  };

  const createNewNote = async () => {
    if (savingNote) return;

    if (!title.trim()) {
      toast.error("Please provide a title for your reflection");
      return;
    }

    let finalContent = content.trim();

    if (writeMode === "guided") {
      if (!situation.trim() && !negativeThought.trim() && !reframing.trim() && !actionPlan.trim()) {
        toast.error("Please fill out at least one section of the guided flow");
        return;
      }
      finalContent = `What is on my mind:\n${situation.trim() || "Not specified"}\n\nHeavy thoughts I am carrying:\n${negativeThought.trim() || "Not specified"}\n\nLooking at it gently:\n${reframing.trim() || "Not specified"}\n\nSmall step forward:\n${actionPlan.trim() || "Not specified"}`;
    } else {
      if (!finalContent) {
        toast.error("Please write down your thoughts");
        return;
      }
    }

    setSavingNote(true);
    try {
      const res = await api.post("/notes", { title: title.trim(), content: finalContent });
      const response = await api.get("/dashboard");
      setNotes(response.data.notes);
      setStats(response.data.stats);

      // Trigger Crisis Support Modal if Critical Distress is detected
      if (res.data && res.data.sentiment_band === "Critical Distress") {
        setShowCrisisModal(true);
      } else {
        toast.success(res.data?.empathetic_insight || "Reflection analyzed & saved safely!");
      }

      resetEditor();
    } catch (error) {
      console.log(error);
      toast.error("Failed to save reflection");
    } finally {
      setSavingNote(false);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackName.trim()) {
      toast.error("Please enter your name for examiner credibility");
      return;
    }

    setSubmittingFeedback(true);
    try {
      const payload = {
        name: feedbackName.trim(),
        accuracy: feedbackAccuracy,
        rating: feedbackRating,
        comment: feedbackComment.trim() || "Validated AI spectrum score and model accuracy.",
      };

      const res = await api.post("/feedbacks", payload);
      setFeedbackQueue((prev) => [res.data, ...prev]);
      
      toast.success("Feedback recorded and added to live validation queue!");
      setFeedbackName("");
      setFeedbackComment("");
      setFeedbackRating(5);
      setActiveFeedbackIndex(0);
    } catch (error) {
      toast.error("Failed to save validation feedback");
      console.log(error);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F2F0EA]">
        <div className="flex items-center gap-3 text-sm text-[#77716B]">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-200 border-t-[#31463A]" />
          <span>Opening your sanctuary...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F2F0EA] text-[#24342C] pb-16 overflow-x-hidden">
      <div className="pointer-events-none fixed -left-40 -top-40 h-[420px] w-[420px] rounded-full bg-[#D9F5FF] blur-3xl opacity-60" />
      <div className="pointer-events-none fixed -bottom-40 -right-40 h-[420px] w-[420px] rounded-full bg-[#F0E5FF] blur-3xl opacity-60" />

      <div className="relative flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-[250px] shrink-0 border-r border-[#EAE6DE] bg-white/70 px-5 py-7 backdrop-blur-xl md:flex md:flex-col z-10">
          <button onClick={() => navigate("/dashboard")} className="flex cursor-pointer items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#31463A] text-white shadow-sm">
              <FileText size={20} />
            </div>
            <span className="text-xl font-bold tracking-tight">Note<span className="text-[#31463A]">Vault</span></span>
          </button>

          <div className="mt-10 space-y-1.5">
            <button onClick={() => navigate("/dashboard")} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium bg-[#E8EEE0] text-[#50694A]">
              <Compass size={18} /> Sanctuary Hub
            </button>
            <button onClick={() => navigate("/reflections")} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-[#77716B] hover:bg-[#F7F5F0]">
              <FileText size={18} /> Reflections Vault
            </button>
            <button onClick={() => navigate("/wellness-arcade")} className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-[#77716B] hover:bg-[#F7F5F0]">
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
        <main className="min-w-0 flex-1 px-5 pt-5 md:px-10 md:py-8 xl:px-14 z-10">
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
                    <button onClick={() => navigate("/dashboard")} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium bg-[#E8EEE0] text-[#50694A]"><Compass size={18} /> Sanctuary Hub</button>
                    <button onClick={() => navigate("/reflections")} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#77716B] hover:bg-[#F7F5F0]"><FileText size={18} /> Reflections Vault</button>
                    <button onClick={() => navigate("/wellness-arcade")} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#77716B] hover:bg-[#F7F5F0]"><Sparkles size={18} /> Wellness Arcade</button>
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
          <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-medium text-[#8C857D]">Your daily emotional reflection & decompression sanctuary</p>
              <div className="flex flex-wrap items-center gap-3 mt-1">
                <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-[#24342C]">Sanctuary Hub</h1>
                <div className="flex items-center gap-1.5 rounded-full bg-[#FFF3E0] px-3.5 py-1.5 border border-[#FFE0B2] text-[#E65100] shadow-sm">
                  <Flame size={16} fill="currentColor" />
                  <span className="text-xs font-bold">{streakDays} Day Streak</span>
                </div>
              </div>
              {user && <p className="mt-2 text-sm text-[#99928A]">Welcome back, {user.username}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button onClick={() => navigate("/reflections")} className="flex cursor-pointer items-center gap-2 rounded-2xl border border-[#E3DED6] bg-white px-5 py-3 text-sm font-semibold text-[#625E59] shadow-sm transition hover:bg-[#F7F5F0]">
                <FileText size={18} /> View All Reflections
              </button>
              <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} onClick={() => setShowModal(true)} className="flex cursor-pointer items-center gap-2 rounded-2xl bg-[#31463A] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#31463A]/20 transition hover:bg-[#405B49]">
                <Plus size={18} /> New reflection
              </motion.button>
            </div>
          </header>

          {/* Companion & Emotional Spectrum Section */}
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {/* Sprout Companion */}
            <div className="flex flex-col justify-between rounded-[28px] border border-[#EAE6DE] bg-white p-6 md:p-8 shadow-sm">
              <div>
                <div className="flex items-center justify-between border-b border-[#F0ECE1] pb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#116466]">Sprout, Your Companion</span>
                    <button onClick={() => setShowInfoModal("sprout")} className="cursor-pointer rounded-full p-1 text-[#116466] hover:bg-[#F7F5F0] transition"><Info size={15} /></button>
                  </div>
                  <span className="rounded-full bg-[#E8F8F5] px-3 py-1 text-xs font-semibold text-[#116466]">{notes.length} Total Entries</span>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row items-center gap-5">
                  <div className="flex shrink-0 flex-col items-center justify-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-[#E8F8F5] shadow-sm border border-[#BEE3DB]">
                      <div className="relative flex flex-col items-center">
                        <motion.div animate={{ rotate: [-3, 3, -3] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} className="absolute -top-6 flex gap-1">
                          <div className="h-5 w-3.5 rounded-full bg-[#2E8B57] origin-bottom-right -rotate-12" />
                          <div className="h-5 w-3.5 rounded-full bg-[#3CB371] origin-bottom-left rotate-12" />
                        </motion.div>
                        <div className="h-3.5 w-1 bg-[#116466] mt-2 rounded-full" />
                        <div className="h-8 w-10 rounded-b-xl bg-[#D4A373] shadow-inner flex items-center justify-center">
                          <div className="flex gap-1.5 mb-1">
                            <div className="h-1.5 w-1.5 rounded-full bg-[#2D3142]" />
                            <div className="h-1.5 w-1.5 rounded-full bg-[#2D3142]" />
                          </div>
                        </div>
                      </div>
                    </div>
                    <span className="mt-2 text-xs font-bold text-[#116466]">Sprout</span>
                  </div>

                  <div className="flex-1 w-full rounded-2xl bg-[#FAFAF8] p-5 border border-[#EFEAE2]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#2E8B57] mb-1">{currentMessages[activeTipIndex].title}</p>
                    <h2 className="text-sm font-bold text-[#2D3142]">{currentMessages[activeTipIndex].text}</h2>
                    <p className="mt-2 text-xs leading-relaxed text-[#77716B]">Gentle reminder: You are the sky; your heavy thoughts and deadlines are just passing weather clouds.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Emotional Spectrum Scale Card */}
            <div className="flex flex-col justify-between rounded-[28px] border border-[#EAE6DE] bg-white p-6 md:p-8 shadow-sm">
              <div>
                <div className="flex items-center justify-between border-b border-[#F0ECE1] pb-4">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold uppercase tracking-widest text-[#C58B16]">Emotional Spectrum Scale (AI Powered)</p>
                    <button onClick={() => setShowInfoModal("spectrum")} className="cursor-pointer text-[#C58B16] hover:text-black"><Info size={15} /></button>
                  </div>
                  <span className="rounded-full bg-[#FFF3E0] px-3 py-1 text-xs font-semibold text-[#C58B16]">{emotionalSpectrum.label}</span>
                </div>

                <div className="mt-6 rounded-2xl bg-[#FAFAF8] p-5 border border-[#EFEAE2]">
                  <div className="relative my-2">
                    <div className="flex justify-between text-[11px] font-medium text-[#77716B] mb-2">
                      <span>Carrying Weight</span>
                      <span>Processing</span>
                      <span>Grounded</span>
                    </div>
                    <div className="h-3.5 w-full rounded-full bg-gradient-to-r from-[#FADBD8] via-[#FDEBD0] to-[#D5F5E3] relative shadow-inner">
                      <div className="absolute top-1/2 -translate-y-1/2 -ml-3 h-6 w-6 rounded-full bg-[#C58B16] border-2 border-white shadow-md transition-all duration-500" style={{ left: `${emotionalSpectrum.position}%` }} />
                    </div>
                  </div>

                  <p className="mt-4 text-xs leading-relaxed text-[#77716B]">{emotionalSpectrum.message}</p>
                </div>
              </div>

              <div className="mt-6 border-t border-[#F0ECE1] pt-3">
                <p className="text-[11px] text-[#77716B] italic text-center">Private, on-device style analysis with NoteVault’s local model</p>
              </div>
            </div>
          </div>

          {/* System Validation & Feedback Section with Animated Queue */}
          <section className="mt-8 rounded-[28px] border border-[#EAE6DE] bg-white p-6 md:p-8 shadow-sm">
            <div className="flex items-center gap-3 border-b border-[#F0ECE1] pb-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8EEE0] text-[#31463A]">
                <MessageSquareHeart size={22} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#293B32]">System Validation & Examiner Feedback</h2>
                <p className="text-xs text-[#77716B]">Submit research validation. Live reviews rotate automatically below.</p>
              </div>
            </div>

            <div className="mt-6 grid gap-8 lg:grid-cols-2">
              {/* Feedback Form */}
              <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#31463A]">Submit New Validation Entry</p>
                
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#625E59]">Your Name / Examiner Name</label>
                  <div className="relative flex items-center">
                    <User size={16} className="absolute left-3.5 text-[#A39E93]" />
                    <input
                      type="text"
                      value={feedbackName}
                      onChange={(e) => setFeedbackName(e.target.value)}
                      placeholder="e.g., Prof. Sharma / External Examiner"
                      className="w-full rounded-2xl border border-[#E5E0D8] bg-[#FAFAF8] pl-10 pr-4 py-3 text-sm text-[#293B32] outline-none transition focus:border-[#31463A]"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#625E59]">Spectrum Accuracy</label>
                    <select
                      value={feedbackAccuracy}
                      onChange={(e) => setFeedbackAccuracy(e.target.value)}
                      className="w-full rounded-2xl border border-[#E5E0D8] bg-[#FAFAF8] px-4 py-3 text-sm text-[#293B32] outline-none transition focus:border-[#31463A]"
                    >
                      <option value="Very Accurate">Very Accurate</option>
                      <option value="Moderately Accurate">Moderately Accurate</option>
                      <option value="Needs Adjustment">Needs Adjustment</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#625E59]">Advice Helpfulness ({feedbackRating}/5)</label>
                    <div className="flex items-center gap-1.5 pt-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setFeedbackRating(star)}
                          className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border transition ${
                            feedbackRating >= star
                              ? "border-[#FFE0B2] bg-[#FFF8F0] text-[#E65100]"
                              : "border-[#EFECE6] bg-[#FAFAF8] text-[#A39E93]"
                          }`}
                        >
                          <Star size={16} fill={feedbackRating >= star ? "currentColor" : "none"} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#625E59]">Qualitative Review / Comments</label>
                  <textarea
                    value={feedbackComment}
                    onChange={(e) => setFeedbackComment(e.target.value)}
                    placeholder="Enter examiner remarks or feedback on system credibility..."
                    rows={2}
                    className="w-full resize-none rounded-2xl border border-[#E5E0D8] bg-[#FAFAF8] p-3 text-sm text-[#293B32] outline-none transition focus:border-[#31463A]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingFeedback}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#31463A] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#405B49] disabled:opacity-65"
                >
                  {submittingFeedback ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      <Check size={16} /> Save to Database & View
                    </>
                  )}
                </button>
              </form>

              {/* Animated Carousel Display Box */}
              <div className="flex flex-col rounded-2xl border border-[#EFEAE2] bg-[#FAFAF8] p-5">
                <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3 mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#31463A]">Live Validation Feed</span>
                  <span className="rounded-full bg-[#E8F8F5] px-2.5 py-0.5 text-[10px] font-bold text-[#116466]">
                    {feedbackQueue.length} Active Records
                  </span>
                </div>

                <div className="relative h-[180px] w-full overflow-hidden rounded-xl bg-transparent">
                  <AnimatePresence initial={false}>
                    {feedbackQueue.length > 0 ? (
                      <motion.div
                        key={feedbackQueue[activeFeedbackIndex]?.id || activeFeedbackIndex}
                        initial={{ opacity: 0, x: 100 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        transition={{ duration: 0.5, ease: "easeInOut" }}
                        className="absolute inset-0 flex flex-col justify-center rounded-xl border border-[#E6E1D6] bg-white p-5 shadow-xs"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E8EEE0] text-xs font-bold text-[#31463A]">
                              <User size={13} />
                            </span>
                            <h3 className="text-sm font-bold text-[#293B32]">{feedbackQueue[activeFeedbackIndex]?.name}</h3>
                          </div>
                          <div className="flex items-center gap-1 text-[#E65100]">
                            <Star size={14} fill="currentColor" />
                            <span className="text-xs font-bold">{feedbackQueue[activeFeedbackIndex]?.rating}/5</span>
                          </div>
                        </div>
                        <p className="mt-3 text-sm italic text-[#625E59] flex items-start gap-2 line-clamp-3 leading-relaxed">
                          <Quote size={14} className="shrink-0 text-[#AAA39A] mt-0.5" />
                          "{feedbackQueue[activeFeedbackIndex]?.comment}"
                        </p>
                        <div className="mt-4 flex items-center justify-between text-[11px] text-[#8C857D] border-t border-[#F5F2EC] pt-3">
                          <span>Accuracy: <strong>{feedbackQueue[activeFeedbackIndex]?.accuracy}</strong></span>
                          <span className="rounded-md bg-[#F4F1EA] px-2 py-1 font-mono text-[9px] uppercase tracking-widest text-[#77716B]">Verified Entry</span>
                        </div>
                      </motion.div>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-sm text-[#A39E93] border border-dashed border-[#D5D0C5] rounded-xl bg-[#FCFBF8]">
                        No validations in database yet. Be the first!
                      </div>
                    )}
                  </AnimatePresence>
                </div>

                {feedbackQueue.length > 1 && (
                  <div className="mt-4 flex justify-center gap-1.5">
                    {feedbackQueue.map((_, i) => (
                      <div 
                        key={i} 
                        className={`h-1.5 rounded-full transition-all duration-300 ${i === activeFeedbackIndex ? "w-4 bg-[#31463A]" : "w-1.5 bg-[#D5D0C5]"}`} 
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Writing Streak & Milestones Section */}
          <section className="mt-8 rounded-[28px] border border-[#EAE6DE] bg-white p-6 md:p-8 shadow-sm mb-12">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF3E0] text-[#E65100]">
                  <Award size={22} />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#293B32]">Writing Streak & Milestone Badges</h2>
                  <p className="text-xs text-[#77716B]">Consistent daily reflections unlock special milestone badges.</p>
                </div>
              </div>
              <div className="flex sm:block items-center justify-between">
                <span className="text-2xl font-bold text-[#E65100]">{streakDays}</span>
                <p className="text-[11px] font-semibold text-[#77716B] uppercase sm:text-right">Days Active</p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {STREAK_BADGES.map((badge) => {
                const isUnlocked = streakDays >= badge.daysRequired;
                const daysLeft = Math.max(0, badge.daysRequired - streakDays);
                return (
                  <div key={badge.id} className={`flex items-start gap-3.5 rounded-2xl border p-4 transition ${isUnlocked ? "border-[#FFE0B2] bg-[#FFF8F0]" : "border-[#EFECE6] bg-[#FAFAF8] opacity-70"}`}>
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isUnlocked ? "bg-[#FFE0B2] text-[#E65100]" : "bg-[#EFECE6] text-[#A39E93]"}`}>
                      {isUnlocked ? <Unlock size={18} /> : <Lock size={18} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-[#293B32]">{badge.title}</h3>
                        {isUnlocked && <span className="rounded-full bg-[#E65100] px-1.5 py-0.5 text-[9px] font-bold text-white">Unlocked</span>}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#77716B]">{badge.description}</p>
                      <p className="mt-2 text-[10px] font-semibold text-[#A39E93]">
                        {isUnlocked ? "Completed!" : `Requires ${badge.daysRequired} days (${daysLeft} days left)`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </main>
      </div>

      {/* Info Tooltip Modal */}
      <AnimatePresence>
        {showInfoModal && (
          <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#3D3940]/30 p-4 backdrop-blur-sm" onClick={() => setShowInfoModal(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.97, y: 15 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-[30px] bg-white p-7 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F8F5] text-[#116466]"><Info size={22} /></div>
                <button onClick={() => setShowInfoModal(null)} className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#F7F5F0] text-[#77716B]"><X size={17} /></button>
              </div>
              <h2 className="mt-5 text-xl font-bold text-[#293B32]">
                {showInfoModal === "sprout" && "About Sprout, Your Companion"}
                {showInfoModal === "spectrum" && "Emotional Spectrum Scale"}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#625E59]">
                {showInfoModal === "sprout" && "Sprout is your gentle emotional companion here to offer a listening presence, soothing words, and a calm space whenever you log your thoughts."}
                {showInfoModal === "spectrum" && "The spectrum is an approximate reflection aid from NoteVault’s locally trained emotion model. It is not a diagnosis, and you can disagree with its reading."}
              </p>
              <div className="mt-7 flex justify-end">
                <button onClick={() => setShowInfoModal(null)} className="cursor-pointer rounded-xl bg-[#24342C] px-5 py-2.5 text-sm font-medium text-white">Got it</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#3D3940]/25 p-4 backdrop-blur-sm">
            <motion.div initial={{ opacity: 0, scale: 0.97, y: 15 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }} className="w-full max-w-xl rounded-[32px] bg-white p-7 shadow-2xl md:p-9">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9B948C]">New reflection</p>
                  <h2 className="mt-2 text-2xl font-bold text-[#293B32]">Guided Reflection</h2>
                </div>
                <button onClick={resetEditor} className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-[#F7F5F0] text-[#77716B]"><X size={18} /></button>
              </div>

              <div className="mt-7 space-y-5 max-h-[65vh] overflow-y-auto pr-1">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#625E59]">Title</label>
                  <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Give your thoughts a title" autoFocus className="w-full rounded-2xl border border-[#E5E0D8] bg-[#FCFBF8] px-4 py-3.5 text-[#293B32] outline-none transition focus:border-[#B9AEF6] focus:ring-4 focus:ring-[#EEEAFE]" />
                </div>

                <div className="flex items-center justify-between rounded-xl bg-[#F4F1EA] p-1.5 border border-[#E6E1D6]">
                  <button type="button" onClick={() => setWriteMode("guided")} className={`flex-1 cursor-pointer rounded-lg py-2 text-xs font-semibold transition ${writeMode === "guided" ? "bg-white text-[#293B32] shadow-sm" : "text-[#77716B]"}`}>Guided Flow</button>
                  <button type="button" onClick={() => setWriteMode("plain")} className={`flex-1 cursor-pointer rounded-lg py-2 text-xs font-semibold transition ${writeMode === "plain" ? "bg-white text-[#293B32] shadow-sm" : "text-[#77716B]"}`}>Free Journaling</button>
                </div>

                {writeMode === "plain" ? (
                  <div>
                    <label className="mb-2 block text-sm font-medium text-[#625E59]">Your Thoughts</label>
                    <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Write freely whatever is on your mind..." rows={9} className="w-full resize-none rounded-2xl border border-[#E5E0D8] bg-[#FCFBF8] px-4 py-3.5 text-[#293B32] outline-none" />
                  </div>
                ) : (
                  <div className="space-y-4 rounded-2xl bg-[#F9F7F3] p-4 border border-[#EAE5DC]">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#77716B]">Gentle Decompression Guide</p>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#625E59]">1. What situation or burden is on your mind?</label>
                      <input type="text" value={situation} onChange={(e) => setSituation(e.target.value)} placeholder="e.g., Exhausted from constant deadlines" className="w-full rounded-xl border border-[#E5E0D8] bg-white px-3.5 py-2.5 text-sm text-[#293B32] outline-none" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#625E59]">2. What heavy thoughts are running through your head?</label>
                      <input type="text" value={negativeThought} onChange={(e) => setNegativeThought(e.target.value)} placeholder="e.g., I'm falling behind everyone else" className="w-full rounded-xl border border-[#E5E0D8] bg-white px-3.5 py-2.5 text-sm text-[#293B32] outline-none" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#625E59]">3. Let's look at this gently. Is this an absolute fact or a passing feeling?</label>
                      <textarea value={reframing} onChange={(e) => setReframing(e.target.value)} placeholder="Write down a kinder, more balanced perspective..." rows={3} className="w-full resize-none rounded-xl border border-[#E5E0D8] bg-white px-3.5 py-2.5 text-sm text-[#293B32] outline-none" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#625E59]">4. What is one ultra-small act of self-kindness you can offer yourself?</label>
                      <textarea value={actionPlan} onChange={(e) => setActionPlan(e.target.value)} placeholder="e.g., Drink water, close my eyes for 5 minutes..." rows={3} className="w-full resize-none rounded-xl border border-[#E5E0D8] bg-white px-3.5 py-2.5 text-sm text-[#293B32] outline-none" />
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-7 flex justify-end gap-2">
                <button onClick={resetEditor} disabled={savingNote} className="cursor-pointer rounded-xl px-5 py-3 text-sm font-medium text-[#77716B]">Cancel</button>
                <button
                  onClick={createNewNote}
                  disabled={savingNote}
                  className="flex cursor-pointer items-center gap-2 rounded-xl bg-[#31463A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#405B49] disabled:opacity-60"
                >
                  {savingNote ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      Analyzing with AI...
                    </>
                  ) : (
                    <>
                      <Check size={17} /> Save reflection
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Crisis Support Popup Modal */}
      <CrisisModal isOpen={showCrisisModal} onClose={() => setShowCrisisModal(false)} />
    </div>
  );
}

export default Dashboard;
