import React from "react";
import { Routes, Route, NavLink } from "react-router-dom";

// Import pages (assume exports are default)
import Home from "./pages/Home.jsx";
import Profile from "./pages/Profile.jsx";
import Matches from "./pages/Matches.jsx";
import Messages from "./pages/Messages.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";

// Animated accent SVG (diagonal hand-drawn underline for headings)
function AccentLine({ className = "" }) {
  return (
    <svg
      className={className}
      height="22"
      width="116"
      viewBox="0 0 116 22"
      fill="none"
      style={{ display: "block" }}
      aria-hidden="true"
    >
      <path
        d="M3 19 C22 6, 43 18, 65 7 S 112 18, 112 19"
        stroke="#E2BBA6"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export default function App() {
  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Sticky Header / Brand Nav */}
      <header
        className="sticky-nav"
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          background: "rgba(255,249,243,0.82)",
          backdropFilter: "blur(16px)",
          boxShadow: "0 2px 30px 0 rgba(226,187,166,0.12)",
          borderBottom: "1px solid var(--border)"
        }}
      >
        <div className="container nav-inner" style={{ display: "flex", alignItems: "center", height: "72px" }}>
          {/* Brand */}
          <NavLink to="/" className="brand" style={{
            fontFamily: '"Dela Gothic One", sans-serif',
            fontWeight: 700,
            fontSize: "2rem",
            color: "var(--primary)",
            textDecoration: "none",
            letterSpacing: "0.02em",
            marginRight: 32
          }}>
            bb
          </NavLink>
          {/* Navigation */}
          <nav style={{ display: "flex", gap: 24, flexGrow: 1 }}>
            <NavLink to="/" end className={({ isActive }) => isActive ? "active nav-link" : "nav-link"}>
              Home
            </NavLink>
            <NavLink to="/matches" className={({ isActive }) => isActive ? "active nav-link" : "nav-link"}>
              Matches
            </NavLink>
            <NavLink to="/messages" className={({ isActive }) => isActive ? "active nav-link" : "nav-link"}>
              Messages
            </NavLink>
            <NavLink to="/admin" className={({ isActive }) => isActive ? "active nav-link" : "nav-link"}>
              Admin
            </NavLink>
          </nav>
          {/* Profile avatar (placeholder for now, can be dynamic later) */}
          <NavLink to="/profile/me" className="nav-avatar" style={{ display: "block", marginLeft: 28 }}>
            <span>
              <img
                src="https://picsum.photos/seed/profile1/40/40"
                alt="My profile"
                style={{
                  borderRadius: "50%",
                  border: "2px solid var(--border)",
                  boxShadow: "0 2px 8px 0 rgba(226,187,166,0.16)",
                  width: 40,
                  height: 40,
                  objectFit: "cover"
                }}
              />
            </span>
          </NavLink>
        </div>
      </header>

      {/* Main Content */}
      <main className="app-content" style={{ flexGrow: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/profile/:userId" element={<Profile />} />
          <Route path="/matches" element={<Matches />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container footer-inner" style={{ padding: "48px 0 24px 0", maxWidth: 800, margin: "0 auto" }}>
          <section className="section-head" style={{ textAlign: "center", marginBottom: 32 }}>
            <span className="eyebrow" style={{
              color: "var(--muted)",
              fontWeight: 500,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              fontSize: "1.05rem"
            }}>
              Love, modernized
            </span>
            <h2 style={{
              fontFamily: '"Dela Gothic One", sans-serif',
              color: "var(--text)",
              fontWeight: 700,
              fontSize: "clamp(1.25rem, 2vw, 1.8rem)",
              margin: "4px 0"
            }}>
              Built by bb — finding your match has never looked this good.
            </h2>
            <AccentLine className="accent-line" style={{ margin: "12px auto 0 auto" }} />
          </section>
          <nav className="footer-links" style={{
            display: "flex",
            gap: 32,
            justifyContent: "center",
            marginBottom: 12,
            flexWrap: "wrap"
          }}>
            <NavLink to="/" className="footer-link" style={{ color: "var(--muted)", textDecoration: "none" }}>
              Home
            </NavLink>
            <NavLink to="/matches" className="footer-link" style={{ color: "var(--muted)", textDecoration: "none" }}>
              Matches
            </NavLink>
            <NavLink to="/messages" className="footer-link" style={{ color: "var(--muted)", textDecoration: "none" }}>
              Messages
            </NavLink>
            <NavLink to="/admin" className="footer-link" style={{ color: "var(--muted)", textDecoration: "none" }}>
              Admin
            </NavLink>
            <NavLink to="/profile/me" className="footer-link" style={{ color: "var(--muted)", textDecoration: "none" }}>
              My Profile
            </NavLink>
          </nav>
          <div style={{ textAlign: "center", color: "var(--muted)", fontSize: "1rem", marginTop: 16 }}>
            &copy; {new Date().getFullYear()} bb. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}