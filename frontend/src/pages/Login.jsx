import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Eye, EyeOff, Lock, Sparkles, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import toast from "react-hot-toast";

function Login() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    setErrorMessage("");
    const cleanIdentifier = identifier.trim();
    if (!cleanIdentifier || !password) {
      const message = "Enter your email or username and password to continue.";
      setErrorMessage(message);
      toast.error(message);
      return;
    }
    setLoading(true);
    try {
      const formData = new URLSearchParams();
      formData.append("username", cleanIdentifier);
      formData.append("password", password);
      const response = await api.post("/login", formData, { headers: { "Content-Type": "application/x-www-form-urlencoded" } });
      if (response?.data?.access_token) {
        localStorage.setItem("token", response.data.access_token);
        toast.success("Welcome back. Your space is ready.");
        navigate("/dashboard");
      }
    } catch (error) {
      const message = error.response?.status === 401
        ? "That sign-in didn't match. Check your details and try again."
        : error.response?.data?.detail || (error.request ? "Can't reach NoteVault right now. Check your connection." : "Something went wrong. Please try again.");
      setErrorMessage(typeof message === "string" ? message : "Unable to sign in. Please try again.");
      toast.error(typeof message === "string" ? message : "Unable to sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="nv-entry relative min-h-screen overflow-hidden bg-[#eeeae2] text-[#17231f]">
      <div className="pointer-events-none absolute inset-0 opacity-[0.17]" style={{ backgroundImage: "radial-gradient(#253d32 0.7px, transparent 0.7px)", backgroundSize: "18px 18px" }} />
      <nav className="relative z-10 mx-auto flex max-w-[1500px] items-center justify-between px-6 py-6 md:px-12">
        <a href="/" className="flex items-center gap-3" aria-label="NoteVault home">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-[#c8f169] text-[#17231f]"><Sparkles size={19} /></span>
          <span className="text-lg font-black tracking-[-0.06em]">NOTEVAULT<span className="text-[#718077]">®</span></span>
        </a>
        <span className="hidden text-[10px] font-bold uppercase tracking-[0.22em] text-[#718077] sm:block">A space to return to yourself</span>
        <button onClick={() => navigate("/register")} className="group flex items-center gap-2 rounded-full border border-[#17231f]/15 px-4 py-2.5 text-xs font-bold transition hover:bg-[#17231f] hover:text-white">
          Create account <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
      </nav>

      <section className="relative mx-auto grid min-h-[calc(100vh-90px)] max-w-[1500px] items-center gap-12 px-6 pb-14 pt-4 md:grid-cols-[1.1fr_.9fr] md:px-12 lg:gap-20">
        <motion.div initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, ease: "easeOut" }} className="relative z-10 py-10">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#17231f]/10 bg-white/45 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#52655a]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#82a83a]" /> Your next chapter starts here
          </div>
          <h1 className="max-w-3xl text-[clamp(4rem,9vw,8.8rem)] font-black leading-[.83] tracking-[-.095em]">
            Make room<br />for <span className="font-serif font-medium italic tracking-[-.08em] text-[#71845b]">you.</span>
          </h1>
          <p className="mt-8 max-w-[430px] text-base leading-7 text-[#647168] md:text-lg">A little space to untangle the day, find your footing, and notice how far you’ve come.</p>
          <a href="#sign-in" className="mt-10 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.16em] text-[#263b31]">
            Step inside <span className="grid h-9 w-9 place-items-center rounded-full bg-[#c8f169] transition-transform hover:translate-y-1"><ArrowDown size={16} /></span>
          </a>

          <div className="mt-14 flex items-center gap-4 border-t border-[#17231f]/10 pt-5">
            <div className="flex -space-x-2">
              {[["#c8f169", "✳"], ["#d3c4ae", "☼"], ["#bfd6ce", "⌁"]].map(([color, glyph]) => <span key={glyph} style={{ backgroundColor: color }} className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#eeeae2] text-sm">{glyph}</span>)}
            </div>
            <p className="text-[11px] font-medium text-[#718077]">Small steps count. Start wherever you are.</p>
          </div>
        </motion.div>

        <motion.div id="sign-in" initial={{ opacity: 0, scale: .96, y: 18 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: .15, duration: .7 }} className="relative mx-auto w-full max-w-[470px] scroll-mt-10">
          <div className="absolute -right-8 -top-8 z-10 hidden h-24 w-24 rotate-12 items-center justify-center rounded-full bg-[#c8f169] text-center text-[9px] font-black uppercase leading-4 tracking-[.14em] text-[#34422e] shadow-lg md:flex">YOUR<br />SAFE<br />SPACE</div>
          <div className="overflow-hidden rounded-[30px] bg-[#f9f8f4] shadow-[0_28px_90px_rgba(29,43,34,.13)]">
            <div className="relative h-36 overflow-hidden bg-[#293b32] px-7 py-6 text-white">
              <div className="absolute -right-2 -top-16 h-52 w-52 rounded-full border border-white/10" />
              <div className="absolute right-10 -top-8 h-48 w-48 rounded-full border border-white/10" />
              <p className="relative text-[10px] font-bold uppercase tracking-[.2em] text-[#c8f169]">FIELD NOTE 001 · PAUSE</p>
              <p className="relative mt-5 max-w-[270px] font-serif text-2xl italic leading-tight">“You can begin again, as many times as you need.”</p>
              <span className="absolute bottom-5 right-6 text-[9px] font-bold uppercase tracking-[.18em] text-white/45">NOTEVAULT JOURNAL</span>
            </div>
            <div className="p-7 sm:p-9">
              <div className="mb-7">
                <p className="text-[10px] font-bold uppercase tracking-[.2em] text-[#859083]">Good to see you</p>
                <h2 className="mt-2 text-3xl font-black tracking-[-.055em]">Pick up your thread.</h2>
              </div>
              <form onSubmit={handleLogin} className="space-y-4" noValidate>
                {errorMessage && <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{errorMessage}</motion.div>}
                <label className="block text-xs font-bold text-[#526159]">EMAIL OR USERNAME
                  <span className="relative mt-2 block"><User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#879188]" /><input value={identifier} onChange={(e) => { setIdentifier(e.target.value); setErrorMessage(""); }} autoComplete="username" disabled={loading} placeholder="you@example.com" className="w-full rounded-xl border border-[#dfe2da] bg-white py-3.5 pl-11 pr-4 text-sm text-[#17231f] outline-none transition placeholder:text-[#b2b8b1] focus:border-[#71845b] focus:ring-4 focus:ring-[#71845b]/10" /></span>
                </label>
                <label className="block text-xs font-bold text-[#526159]">PASSWORD
                  <span className="relative mt-2 block"><Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#879188]" /><input type={showPassword ? "text" : "password"} value={password} onChange={(e) => { setPassword(e.target.value); setErrorMessage(""); }} autoComplete="current-password" disabled={loading} placeholder="Enter your password" className="w-full rounded-xl border border-[#dfe2da] bg-white py-3.5 pl-11 pr-12 text-sm text-[#17231f] outline-none transition placeholder:text-[#b2b8b1] focus:border-[#71845b] focus:ring-4 focus:ring-[#71845b]/10" /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-[#879188] hover:bg-[#f0f1ec]">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></span>
                </label>
                <button type="submit" disabled={loading} className="group mt-2 flex w-full items-center justify-between rounded-xl bg-[#24372e] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#344c3f] disabled:opacity-60">
                  <span>{loading ? "Finding your space…" : "Continue your journey"}</span><span className="grid h-8 w-8 place-items-center rounded-full bg-[#c8f169] text-[#24372e] transition-transform group-hover:translate-x-1"><ArrowRight size={16} /></span>
                </button>
              </form>
              <p className="mt-6 text-center text-xs text-[#89928a]">New to NoteVault? <button onClick={() => navigate("/register")} className="font-bold text-[#50694a] underline decoration-[#a6b49a] underline-offset-4">Create your space</button></p>
            </div>
          </div>
          <p className="mt-4 text-center text-[9px] font-bold uppercase tracking-[.2em] text-[#8d968c]">No rush. No judgement. Just you.</p>
        </motion.div>
      </section>
    </main>
  );
}

export default Login;
