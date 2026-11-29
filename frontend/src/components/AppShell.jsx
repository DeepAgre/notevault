import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { NavLink, useLocation, useNavigate, useOutlet } from "react-router-dom";
import { BookOpen, Compass, FileText, Info, LogOut, Menu, Settings, Sparkles, Trash2, X } from "lucide-react";
import GlobalAudioPlayer from "./GlobalAudioPlayer";

const links = [
  { to: "/dashboard", label: "Today", icon: Compass },
  { to: "/reflections", label: "Journal", icon: FileText },
  { to: "/wellness-arcade", label: "Reset room", icon: Sparkles },
  { to: "/resources", label: "Resources", icon: BookOpen },
  { to: "/trash", label: "Recently removed", icon: Trash2 },
];

export default function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const outlet = useOutlet();
  const logout = () => { localStorage.removeItem("token"); navigate("/"); };
  const navItem = ({ to, label, icon: Icon }) => (
    <NavLink key={to} to={to} end={to === "/dashboard"} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nv-nav-link ${isActive ? "is-active" : ""}`}>
      <Icon size={17} strokeWidth={1.7} /><span>{label}</span>
    </NavLink>
  );

  return (
    <div className="nv-app-shell">
      <aside className={`nv-sidebar ${menuOpen ? "is-open" : ""}`}>
        <button className="nv-brand" onClick={() => navigate("/dashboard")} aria-label="NoteVault home">
          <span className="nv-brand-mark"><span>N</span></span><span>NOTEVAULT</span>
        </button>
        <p className="nv-side-intro">A private place to put things down.</p>
        <div className="nv-side-label">YOUR NOTEBOOK</div>
        <nav className="nv-main-nav" aria-label="Main navigation">{links.map(navItem)}</nav>
        <div className="nv-sidebar-player"><GlobalAudioPlayer /></div>
        <div className="nv-sidebar-bottom">
          <div className="nv-side-quote"><span>“</span><p>You can come back to this later.</p></div>
          <div className="nv-secondary-nav">
            <NavLink to="/settings" onClick={() => setMenuOpen(false)} className={({ isActive }) => `nv-nav-link ${isActive ? "is-active" : ""}`}><Settings size={17} /><span>Settings</span></NavLink>
            <NavLink to="/about" onClick={() => setMenuOpen(false)} className={({ isActive }) => `nv-nav-link ${isActive ? "is-active" : ""}`}><Info size={17} /><span>About NoteVault</span></NavLink>
          </div>
          <button className="nv-logout" onClick={logout}><LogOut size={16} /> Sign out</button>
        </div>
      </aside>
      <div className="nv-content-column">
        <header className="nv-mobile-topbar">
          <button className="nv-brand" onClick={() => navigate("/dashboard")}><span className="nv-brand-mark"><span>N</span></span><span>NOTEVAULT</span></button>
          <button className="nv-menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close navigation" : "Open navigation"}>{menuOpen ? <X /> : <Menu />}</button>
        </header>
        <div className="nv-route-frame">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={location.pathname} className="nv-route-transition" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2, ease: "easeOut" }}>
              {outlet}
            </motion.div>
          </AnimatePresence>
        </div>
        <nav className="nv-mobile-nav" aria-label="Main navigation">{links.slice(0, 4).map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === "/dashboard"} aria-label={label} className={({ isActive }) => isActive ? "is-active" : ""}><Icon size={18} /><span>{label}</span></NavLink>)}</nav>
      </div>
      {menuOpen && <button className="nv-menu-scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    </div>
  );
}
