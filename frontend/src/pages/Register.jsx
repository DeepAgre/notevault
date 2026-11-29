import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import toast from "react-hot-toast";

function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const validateForm = () => {
    const cleanUsername = username.trim();
    const cleanEmail = email.trim();
    if (!cleanUsername || !cleanEmail || !password) return "Please fill in all required fields.";
    if (cleanUsername.length < 3 || cleanUsername.length > 25) return "Username must be between 3 and 25 characters.";
    if (!/^[a-zA-Z0-9_]+$/.test(cleanUsername)) return "Username can only contain letters, numbers, and underscores.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return "Please enter a valid email address.";
    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
      return "Use at least 6 characters with an uppercase letter, lowercase letter, and number.";
    }
    return null;
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      toast.error(validationError);
      return;
    }
    setLoading(true);
    setErrorMessage("");
    try {
      await api.post("/register", { username: username.trim(), email: email.trim().toLowerCase(), password });
      toast.success("Account created successfully!");
      navigate("/");
    } catch (error) {
      const message = error.response?.status === 400
        ? error.response.data?.detail || "Email or username already exists."
        : "Unable to create your account. Please try again.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="nv-register-page">
      <header className="nv-register-header">
        <button className="nv-register-brand" onClick={() => navigate("/")}><span>N</span><b>NOTEVAULT</b></button>
        <button className="nv-register-back" onClick={() => navigate("/")}>Already have an account? <span>Sign in</span></button>
      </header>
      <section className="nv-register-content">
        <div className="nv-register-intro">
          <p>START WITH A BLANK PAGE</p>
          <h1>A place for what’s on your mind.</h1>
          <span>Your journal is private to your account. Make an entry whenever you need the space.</span>
        </div>
        <section className="nv-register-card">
          <div className="nv-register-card-heading"><p>NOTEVAULT / NEW ACCOUNT</p><h2>Create your space.</h2><span>Set up your account to begin.</span></div>
          <form onSubmit={handleRegister} className="nv-register-form" noValidate>
            {errorMessage && <div className="nv-register-error" role="alert">{errorMessage}</div>}
            <label htmlFor="register-username">Username</label>
            <div className="nv-register-input"><User size={17} /><input id="register-username" value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" placeholder="Choose a username" /></div>
            <p className="nv-register-hint">3–25 characters. Letters, numbers, and underscores.</p>
            <label htmlFor="register-email">Email</label>
            <div className="nv-register-input"><Mail size={17} /><input id="register-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="you@example.com" /></div>
            <label htmlFor="register-password">Password</label>
            <div className="nv-register-input"><Lock size={17} /><input id="register-password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" placeholder="Create a password" /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
            <p className="nv-register-hint">At least 6 characters, including uppercase, lowercase, and a number.</p>
            <button className="nv-register-submit" type="submit" disabled={loading}><span>{loading ? "Creating account…" : "Create account"}</span><ArrowRight size={18} /></button>
          </form>
        </section>
      </section>
      <footer className="nv-register-footer"><span>NOTEVAULT</span><span>Your words stay yours.</span></footer>
    </main>
  );
}

export default Register;
