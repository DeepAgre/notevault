import { lazy, Suspense, useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import AppShell from "./components/AppShell";

const Settings = lazy(() => import("./pages/Settings"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Trash = lazy(() => import("./pages/Trash"));
const Resources = lazy(() => import("./pages/Resources"));
const Reflections = lazy(() => import("./pages/Reflections"));
const WellnessArcade = lazy(() => import("./pages/WellnessArcade"));
const About = lazy(() => import("./pages/About"));

function App() {
  const [opening, setOpening] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setOpening(false), 900);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <Suspense fallback={<div className="nv-route-loading" aria-label="Loading page" />}>
      <Routes>

        {/* Public routes */}
        <Route
          path="/"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />

        {/* Protected routes */}
        <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/trash" element={<Trash />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/reflections" element={<Reflections />} />
          <Route path="/wellness-arcade" element={<WellnessArcade />} />
          <Route path="/about" element={<About />} />
        </Route>

      </Routes>
      </Suspense>
      <AnimatePresence>
        {opening && <motion.div className="nv-opening-screen" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} aria-label="Opening NoteVault" role="status">
          <motion.div className="nv-opening-mark" initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.35 }}><span>N</span></motion.div>
          <p>NOTEVAULT</p><div className="nv-opening-track"><motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.75, ease: "easeInOut" }} /></div>
        </motion.div>}
      </AnimatePresence>
    </>
  );
}

export default App;
