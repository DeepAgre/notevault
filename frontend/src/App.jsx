import { lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";
import GlobalAudioPlayer from "./components/GlobalAudioPlayer";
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

// Helper component to conditionally display the global player only on authenticated pages
function ConditionalAudioPlayer() {
  const location = useLocation();
  const publicPaths = ["/", "/register"];

  // If the user is on the login or register page, do not render the audio player
  if (publicPaths.includes(location.pathname)) {
    return null;
  }

  return <GlobalAudioPlayer />;
}

function App() {
  return (
    <>
      {/* Conditionally rendered Persistent Global Music Player */}
      <ConditionalAudioPlayer />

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
    </>
  );
}

export default App;
