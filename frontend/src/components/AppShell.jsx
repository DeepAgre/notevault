import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Compass, FileText, Info, LogOut, Menu, Settings, Sparkles, Trash2, X } from "lucide-react";

const links = [
  { to: "/dashboard", label: "Home", icon: Compass },
  { to: "/reflections", label: "Journal", icon: FileText },
  { to: "/wellness-arcade", label: "Arcade", icon: Sparkles },
  { to: "/resources", label: "Resources", icon: BookOpen },
  { to: "/trash", label: "Recently removed", icon: Trash2 },
];
const secondary = [
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/about", label: "About NoteVault", icon: Info },
];

export default function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const logout = () => { localStorage.removeItem("token"); navigate("/"); };
  const navItem = ({ to, label, icon: Icon }) => (
    <NavLink key={to} to={to} onClick={() => setMenuOpen(false)} className={({ isActive }) => `nv-nav-link ${isActive ? "is-active" : ""}`}>
      <Icon size={18} strokeWidth={1.8} /><span>{label}</span><span className="nv-nav-arrow">↗</span>
    </NavLink>
  );
  return (
    <div className="nv-app-shell">
      <aside className={`nv-sidebar ${menuOpen ? "is-open" : ""}`}>
        <button className="nv-brand" onClick={() => navigate("/dashboard")} aria-label="NoteVault home">
          <span className="nv-brand-mark"><Sparkles size={19} /></span><span>NOTEVAULT<span className="nv-brand-dot">®</span></span>
        </button>
        <div className="nv-side-label">YOUR SPACE</div>
        <nav className="nv-main-nav" aria-label="Main navigation">{links.map(navItem)}</nav>
        <div className="nv-side-label nv-more-label">MORE</div>
        <nav className="nv-secondary-nav" aria-label="More navigation">{secondary.map(navItem)}</nav>
        <div className="nv-sidebar-bottom">
          <div className="nv-note-card"><span className="nv-note-kicker">A SMALL REMINDER</span><p>You don’t have to have it all figured out to begin.</p><span className="nv-note-star">✳</span></div>
          <button className="nv-logout" onClick={logout}><LogOut size={17} /> Sign out</button>
        </div>
      </aside>
      <div className="nv-content-column">
        <header className="nv-mobile-topbar">
          <button className="nv-brand" onClick={() => navigate("/dashboard")}><span className="nv-brand-mark"><Sparkles size={17} /></span><span>NOTEVAULT</span></button>
          <button className="nv-menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close navigation" : "Open navigation"}>{menuOpen ? <X /> : <Menu />}</button>
        </header>
        <AnimatePresence mode="wait">
          <motion.div key={location.pathname} className="nv-route-frame" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} transition={{ duration: .2, ease: "easeOut" }}>
            <Outlet />
          </motion.div>
        </AnimatePresence>
        <nav className="nv-mobile-nav" aria-label="Mobile navigation">{links.slice(0, 4).map(({to,label,icon:Icon})=><NavLink key={to} to={to} aria-label={label} className={({isActive})=>isActive?"is-active":""}><Icon size={19}/><span>{label}</span></NavLink>)}</nav>
      </div>
      {menuOpen && <button className="nv-menu-scrim" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    </div>
  );
}
