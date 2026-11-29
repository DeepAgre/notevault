import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Lock, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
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
    <main className="nv-login">
      <header className="nv-login-header">
        <Link to="/" className="nv-login-brand" aria-label="NoteVault home"><span className="nv-login-mark">N</span><span>NOTEVAULT</span></Link>
        <p>A private journal for everyday life.</p>
        <Link to="/register" className="nv-login-register">Create an account <ArrowRight size={15} /></Link>
      </header>

      <section className="nv-login-layout">
        <div className="nv-login-intro">
          <p className="nv-login-kicker">YOUR SPACE, AT YOUR PACE</p>
          <h1>Put the day<br />down for a while.</h1>
          <p className="nv-login-description">A private place to write what’s on your mind, make sense of it, and return when you’re ready.</p>
          <div className="nv-login-note"><span>01</span><p>Start with one sentence. You can add the rest later.</p></div>
        </div>

        <section id="sign-in" className="nv-login-panel">
          <div className="nv-login-panel-heading">
            <p>NOTEVAULT / SIGN IN</p>
            <h2>Welcome back.</h2>
            <span>Pick up where you left off.</span>
          </div>
          <form onSubmit={handleLogin} className="nv-login-form" noValidate>
            {errorMessage && <div role="alert" className="nv-login-error">{errorMessage}</div>}
            <label htmlFor="login-identifier">Email or username</label>
            <div className="nv-login-input-wrap"><User size={17} aria-hidden="true" /><input id="login-identifier" value={identifier} onChange={(event) => { setIdentifier(event.target.value); setErrorMessage(""); }} autoComplete="username" disabled={loading} placeholder="you@example.com" /></div>
            <label htmlFor="login-password">Password</label>
            <div className="nv-login-input-wrap"><Lock size={17} aria-hidden="true" /><input id="login-password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => { setPassword(event.target.value); setErrorMessage(""); }} autoComplete="current-password" disabled={loading} placeholder="Enter your password" /><button className="nv-login-password-toggle" type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
            <button className="nv-login-submit" type="submit" disabled={loading}><span>{loading ? "Signing in…" : "Sign in"}</span><ArrowRight size={18} /></button>
          </form>
          <p className="nv-login-bottom">New to NoteVault? <Link to="/register">Create your account</Link></p>
        </section>
      </section>
      <footer className="nv-login-footer"><span>NOTEVAULT</span><span>Your words stay yours.</span></footer>
    </main>
  );
}

export default Login;
