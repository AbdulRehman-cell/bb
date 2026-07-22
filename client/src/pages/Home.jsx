import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

// Animated accent line for section titles (as in App.jsx)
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

// Soft mesh gradient used for section backgrounds
function MeshBg({ className = "" }) {
  return (
    <div
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        borderRadius: "32px",
        background: "radial-gradient(ellipse at 25% 25%, #FFE4C2 60%, #F9B14B 90%, #FFF9F3 100%)",
        opacity: 0.45,
        filter: "blur(32px)",
      }}
    />
  );
}

// Collaged hero illustrations (circular frames + accents)
function HeroArt() {
  return (
    <div style={{ position: "relative", width: "330px", height: "320px", margin: "0 auto" }}>
      {/* Couples */}
      <img
        src="https://picsum.photos/id/1012/120/120"
        alt="Couple 1"
        style={{
          position: "absolute",
          left: 0,
          top: 65,
          width: 110,
          height: 110,
          borderRadius: "50%",
          boxShadow: "0 8px 32px 0 rgba(226,187,166,0.22)",
          border: "6px solid var(--surface-2)",
          objectFit: "cover",
          zIndex: 2
        }}
      />
      <img
        src="https://picsum.photos/id/1011/120/120"
        alt="Couple 2"
        style={{
          position: "absolute",
          right: 0,
          top: 20,
          width: 100,
          height: 100,
          borderRadius: "50%",
          boxShadow: "0 8px 32px 0 rgba(249,177,75,0.23)",
          border: "6px solid var(--surface)",
          objectFit: "cover",
          zIndex: 2
        }}
      />
      <img
        src="https://picsum.photos/id/1027/120/120"
        alt="Couple 3"
        style={{
          position: "absolute",
          left: "35%",
          top: 0,
          width: 88,
          height: 88,
          borderRadius: "50%",
          boxShadow: "0 8px 32px 0 rgba(103,152,169,0.18)",
          border: "6px solid var(--surface-2)",
          objectFit: "cover",
          zIndex: 2
        }}
      />
      {/* Accent shape: blue circle */}
      <svg
        width="80"
        height="80"
        style={{
          position: "absolute",
          left: 120,
          top: 200,
          zIndex: 1
        }}
      >
        <circle cx="40" cy="40" r="38"
          fill="#6798A9"
          opacity="0.18"
        />
      </svg>
      {/* Accent shape: abstract yellow */}
      <svg
        width="62"
        height="40"
        style={{
          position: "absolute",
          left: 40,
          top: 210,
          zIndex: 1
        }}
      >
        <ellipse cx="31" cy="20" rx="30" ry="16"
          fill="#F9B14B"
          opacity="0.24"
        />
      </svg>
      {/* Accent: scribble line */}
      <svg
        width="110"
        height="34"
        style={{
          position: "absolute",
          left: 110,
          top: 60,
          zIndex: 2
        }}
      >
        <path
          d="M5 27 Q32 6, 55 22 T105 18"
          stroke="#A3927A"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
          opacity="0.35"
        />
      </svg>
    </div>
  );
}

// Feature cards
const FEATURES = [
  {
    icon: (
      <svg className="feature-icon" width="44" height="44" fill="none">
        <rect width="44" height="44" rx="15" fill="#F9B14B" opacity="0.2" />
        <path d="M23 13a7 7 0 0 1 7 7c0 5-7 10-7 10s-7-5-7-10a7 7 0 0 1 7-7z" fill="#E35D4F" stroke="#E2BBA6" strokeWidth="1.5" />
        <circle cx="23" cy="20" r="2.1" fill="#6798A9" />
      </svg>
    ),
    title: "Real Connections",
    desc: "Pairing people based on genuine compatibility for meaningful relationships.",
  },
  {
    icon: (
      <svg className="feature-icon" width="44" height="44" fill="none">
        <rect width="44" height="44" rx="15" fill="#6798A9" opacity="0.15" />
        <path d="M22 12l12 10-12 10-12-10 12-10z" stroke="#B2392B" strokeWidth="1.8" fill="#FFE4C2" />
      </svg>
    ),
    title: "Private Messaging",
    desc: "Secure chat platform to safely get to know your matches with full privacy.",
  },
  {
    icon: (
      <svg className="feature-icon" width="44" height="44" fill="none">
        <ellipse cx="22" cy="22" rx="16" ry="16" fill="#E35D4F" opacity="0.13" />
        <path d="M22 13v18M13 22h18" stroke="#6798A9" strokeWidth="2.2" />
      </svg>
    ),
    title: "Curated Profiles",
    desc: "Every profile is carefully reviewed for authenticity and safety.",
  }
];

// "How It Works" steps
const HOW_IT_WORKS = [
  {
    label: "Create Your Profile",
    icon: (
      <svg width="44" height="44" fill="none">
        <rect width="44" height="44" rx="15" fill="#F6EDE3" />
        <ellipse cx="22" cy="18" rx="7" ry="8" fill="#F9B14B" />
        <rect x="12" y="28" width="20" height="7" rx="3.5" fill="#E35D4F" />
      </svg>
    ),
  },
  {
    label: "Browse & Match",
    icon: (
      <svg width="44" height="44" fill="none">
        <rect width="44" height="44" rx="15" fill="#FFE4C2" />
        <path d="M17 27 l5-5 5 5" stroke="#6798A9" strokeWidth="2.2" fill="none" />
        <circle cx="22" cy="17" r="6" fill="#E35D4F" />
      </svg>
    ),
  },
  {
    label: "Start a Conversation",
    icon: (
      <svg width="44" height="44" fill="none">
        <rect width="44" height="44" rx="15" fill="#6798A9" opacity="0.10" />
        <rect x="12" y="16" width="21" height="14" rx="7" fill="#F9B14B" />
        <path d="M18 29l5-3 5 3" stroke="#B2392B" strokeWidth="1.6" fill="none" />
      </svg>
    ),
  },
];

// Top testimonials
const TESTIMONIALS = [
  {
    quote:
      "We met through bb and instantly hit it off—three months later we’re inseparable. The thoughtful design made connecting effortless.",
    name: "Riley & Morgan",
    avatar: "https://picsum.photos/seed/testimonial1/72/72",
    location: "San Francisco",
  },
  {
    quote:
      "Safety and authenticity first—my experience was genuinely warm and supportive throughout. bb’s community feels real!",
    name: "Leila",
    avatar: "https://picsum.photos/seed/testimonial2/72/72",
    location: "Chicago",
  },
  {
    quote:
      "I found love AND lasting friendship. Unlike apps full of swipes, bb values real people and real stories.",
    name: "Sam & Alex",
    avatar: "https://picsum.photos/seed/testimonial3/72/72",
    location: "Austin",
  },
];

// FAQ entries
const FAQS = [
  {
    q: "Is bb safe? Are profiles verified?",
    a: "Absolutely! All profiles are reviewed and flagged for authenticity by our admin team.",
  },
  {
    q: "Can I message anyone?",
    a: "You can chat privately once you’ve matched—every conversation is encrypted for your privacy.",
  },
  {
    q: "Is bb free to use?",
    a: "Yes, bb is free. All core features are available, with no hidden fees. Optional premium perks coming soon!",
  },
  {
    q: "How do I report inappropriate content?",
    a: "You can report any profile or message directly from their card or chat. Our admin will review it swiftly.",
  },
];

export default function Home() {
  // Live stats (users, matches, messages)
  const [stats, setStats] = useState({
    users: null,
    matches: null,
    messages: null,
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState(null);

  useEffect(() => {
    async function loadStats() {
      setLoadingStats(true);
      try {
        // Parallel API requests
        const [usersRes, matchesRes, messagesRes] = await Promise.all([
          axios.get("/api/users"),
          axios.get("/api/matches"),
          axios.get("/api/messages"),
        ]);
        setStats({
          users: usersRes.data?.length ?? 0,
          matches: matchesRes.data?.length ?? 0,
          messages: messagesRes.data?.length ?? 0,
        });
        setStatsError(null);
      } catch (err) {
        setStats({
          users: null,
          matches: null,
          messages: null,
        });
        setStatsError("Failed to load stats.");
      } finally {
        setLoadingStats(false);
      }
    }
    loadStats();
  }, []);

  return (
    <main>
      {/* HERO */}
      <section className="hero" style={{ position: "relative", overflow: "hidden" }}>
        <MeshBg />
        <div className="container" style={{ position: "relative", zIndex: 2 }}>
          <div className="hero-content" style={{ display: "flex", flexDirection: "row", gap: 56, alignItems: "center", minHeight: 420 }}>
            <div style={{ flex: 1 }}>
              <span className="eyebrow">Find Your Story</span>
              <h1>
                Discover <span className="gradient-text">genuine romance</span>
                <span style={{ display: "block", marginLeft: 2 }}>in a vibrant community.</span>
              </h1>
              <AccentLine style={{ margin: "16px 0" }} />
              <p className="hero-subtitle" style={{ maxWidth: 500 }}>
                bb’s playful, thoughtful platform matches you for connection beyond swipes, curated for warmth and authenticity.
              </p>
              <div className="hero-actions" style={{ marginTop: 38 }}>
                <Link to="/matches" className="btn btn-primary" style={{ marginRight: 20 }}>Browse Profiles</Link>
                <Link to="/profile/me" className="btn btn-secondary">Create Account</Link>
              </div>
            </div>
            <HeroArt />
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section" style={{ position: "relative" }}>
        <MeshBg />
        <div className="container">
          <div className="section-head" style={{ textAlign: "center" }}>
            <span className="eyebrow">Why bb?</span>
            <h2>
              Designed for <span className="gradient-text">real relationships</span>
            </h2>
            <AccentLine style={{ margin: "0 auto 24px auto" }} />
            <p style={{ maxWidth: 480, margin: "0 auto", color: "var(--muted)" }}>
              Our features foster safety, comfort, and genuine connections—no gimmicks, just a thoughtful experience.
            </p>
          </div>
          <div className="grid grid-3" style={{ marginTop: 40, position: "relative" }}>
            {FEATURES.map((f, idx) => (
              <div className="feature-card" key={idx} style={{ position: "relative" }}>
                {f.icon}
                <div style={{ marginTop: 20, fontWeight: 700, fontSize: "1.22rem", color: "var(--primary)" }}>{f.title}</div>
                <div style={{ marginTop: 10, color: "var(--muted)", minHeight: 48 }}>{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section" style={{ position: "relative" }}>
        <MeshBg />
        <div className="container">
          <div className="section-head" style={{ textAlign: "center" }}>
            <span className="eyebrow">How it works</span>
            <h2>
              Effortless <span className="gradient-text">connection</span> in three steps
            </h2>
            <AccentLine style={{ margin: "0 auto 26px auto" }} />
            <p style={{ maxWidth: 420, margin: "0 auto", color: "var(--muted)" }}>
              bb simplifies dating so you can focus on genuine moments, not endless scrolling.
            </p>
          </div>
          <div className="grid grid-3" style={{ marginTop: 44 }}>
            {HOW_IT_WORKS.map((step, i) => (
              <div className="step" key={i}>
                <div className="step-num" style={{
                  background: "var(--surface)",
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: "1.25rem",
                  color: "var(--accent)",
                  margin: "0 auto 8px auto",
                  boxShadow: "0 2px 8px rgba(226,187,166,0.08)"
                }}>{i + 1}</div>
                <div style={{ marginBottom: 12 }}>{step.icon}</div>
                <div style={{ fontWeight: 700, fontSize: "1.13rem", color: "var(--primary)" }}>{step.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LIVE STATS */}
      <section className="section" style={{ background: "var(--surface-2)", borderTop: "1px solid var(--border)" }}>
        <div className="container">
          <div className="section-head" style={{ textAlign: "center" }}>
            <span className="eyebrow">Join our thriving community!</span>
            <h2>
              bb by the <span className="gradient-text">numbers</span>
            </h2>
            <AccentLine style={{ margin: "0 auto 22px auto" }} />
          </div>
          {loadingStats ? (
            <div style={{ textAlign: "center", color: "var(--muted)", fontSize: "1.2rem" }}>Loading stats…</div>
          ) : statsError ? (
            <div style={{ textAlign: "center", color: "var(--muted)", fontSize: "1.2rem" }}>{statsError}</div>
          ) : (
            <div className="stats" style={{ display: "flex", justifyContent: "center", gap: 56, marginTop: 18 }}>
              <div>
                <div className="stat-value" style={{ color: "var(--primary)", fontWeight: 700, fontSize: "2.3rem" }}>
                  {stats.users > 9999 ? "10,000+" : stats.users ?? 0}
                </div>
                <div className="stat-label" style={{ color: "var(--muted)", fontWeight: 500 }}>Active users</div>
              </div>
              <div>
                <div className="stat-value" style={{ color: "var(--accent)", fontWeight: 700, fontSize: "2.3rem" }}>
                  {stats.matches > 4999 ? "5,000+" : stats.matches ?? 0}
                </div>
                <div className="stat-label" style={{ color: "var(--muted)", fontWeight: 500 }}>Matches made</div>
              </div>
              <div>
                <div className="stat-value" style={{ color: "var(--secondary)", fontWeight: 700, fontSize: "2.3rem" }}>
                  {stats.messages > 19999 ? "20,000+" : stats.messages ?? 0}
                </div>
                <div className="stat-label" style={{ color: "var(--muted)", fontWeight: 500 }}>Messages sent</div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SHOWCASE / GALLERY */}
      <section className="section" style={{ position: "relative" }}>
        <MeshBg />
        <div className="container">
          <div className="section-head" style={{ textAlign: "center" }}>
            <span className="eyebrow">Community Gallery</span>
            <h2>
              Moments & <span className="gradient-text">memories</span>
            </h2>
            <AccentLine style={{ margin: "0 auto 20px auto" }} />
            <p style={{ color: "var(--muted)", maxWidth: 430, margin: "0 auto" }}>
              See joyful connections and authentic stories—proof that bb isn’t just an app, it’s a culture.
            </p>
          </div>
          <div className="grid grid-4" style={{ marginTop: 36 }}>
            {[1, 2, 3, 4].map((n) => (
              <div className="card" key={n} style={{ position: "relative", overflow: "hidden", border: "1px solid var(--border)", boxShadow: "0 2px 24px rgba(226,187,166,0.09)" }}>
                <img
                  src={`https://picsum.photos/800/500?random=${n + 15}`}
                  alt={`Gallery ${n}`}
                  style={{ width: "100%", height: "180px", objectFit: "cover", borderRadius: "18px 18px 0 0" }}
                />
                <div style={{ padding: "24px", minHeight: "80px" }}>
                  <span className="badge" style={{ background: "var(--surface-2)", color: "var(--primary)", fontWeight: 700, fontSize: 15, marginRight: 8 }}>
                    {["Picnic Date", "Travel Together", "Midweek Fun", "Celebration"][n - 1]}
                  </span>
                  <div style={{ color: "var(--muted)", fontWeight: 500, marginTop: 6 }}>
                    {"Building real memories, not just matches."}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section" style={{ position: "relative", background: "var(--surface)" }}>
        <MeshBg />
        <div className="container">
          <div className="section-head" style={{ textAlign: "center" }}>
            <span className="eyebrow">Success Stories</span>
            <h2>
              Love and <span className="gradient-text">trust</span>
            </h2>
            <AccentLine style={{ margin: "0 auto 24px auto" }} />
            <p style={{ color: "var(--muted)", maxWidth: 440, margin: "0 auto" }}>
              Our users found friendship, romance, and confidence—find your own chapter next!
            </p>
          </div>
          <div className="grid grid-3" style={{ marginTop: 32 }}>
            {TESTIMONIALS.map((t, idx) => (
              <div className="testimonial-card" key={idx} style={{
                background: "var(--surface-2)",
                padding: "32px 24px",
                borderRadius: "22px",
                boxShadow: "0 2px 18px rgba(248,179,75,0.11)",
                border: "1px solid var(--border)"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 14 }}>
                  <img
                    src={t.avatar}
                    alt={t.name}
                    style={{
                      width: 64,
                      height: 64,
                      borderRadius: "50%",
                      border: "4px solid var(--surface)",
                      objectFit: "cover",
                    }}
                  />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 19, color: "var(--primary)" }}>{t.name}</div>
                    <div style={{ fontSize: 15, color: "var(--muted)" }}>{t.location}</div>
                  </div>
                </div>
                <div style={{ color: "var(--text)", fontWeight: 500, fontSize: "1.05rem", marginBottom: 14 }}>
                  "{t.quote}"
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section" style={{ background: "var(--bg)", borderTop: "1px solid var(--border)" }}>
        <div className="container">
          <div className="section-head" style={{ textAlign: "center" }}>
            <span className="eyebrow">FAQs</span>
            <h2>
              Everything you <span className="gradient-text">need to know</span>
            </h2>
            <AccentLine style={{ margin: "0 auto 24px auto" }} />
            <p style={{ color: "var(--muted)", maxWidth: 440, margin: "0 auto" }}>
              Got a question? We’re here to make every step warm, safe, and easy.
            </p>
          </div>
          <div className="grid grid-2" style={{ marginTop: 38 }}>
            {FAQS.map((f, i) => (
              <div className="card" key={i} style={{ padding: "28px", border: "1px solid var(--border)", boxShadow: "0 2px 18px rgba(226,187,166,0.10)" }}>
                <div style={{ fontWeight: 700, fontSize: "1.15rem", color: "var(--primary)" }}>{f.q}</div>
                <div style={{ marginTop: 10, color: "var(--muted)" }}>{f.a}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="section" style={{ background: "var(--surface-2)", position: "relative", borderTop: "1px solid var(--border)" }}>
        <MeshBg />
        <div className="container">
          <div className="section-head" style={{ textAlign: "center" }}>
            <span className="eyebrow">Ready to start?</span>
            <h2>
              Join <span className="gradient-text">bb today</span>
            </h2>
            <AccentLine style={{ margin: "0 auto 24px auto" }} />
            <p style={{ color: "var(--muted)", maxWidth: 430, margin: "0 auto" }}>
              Your story begins with a single profile. Connect, chat, and discover more—no stress, just authenticity!
            </p>
          </div>
          <div style={{ textAlign: "center", marginTop: 38 }}>
            <Link to="/profile/me" className="btn btn-primary" style={{ fontSize: "1.19rem", padding: "18px 52px" }}>
              Get Started For Free
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer" style={{ background: "var(--surface)", borderTop: "1px solid var(--border)", marginTop: 0 }}>
        <div className="container" style={{ display: "flex", flexDirection: "row", alignItems: "center", padding: "36px 0" }}>
          <div style={{ flex: 1 }}>
            <span className="brand" style={{
              fontFamily: '"Dela Gothic One", sans-serif',
              fontWeight: 700,
              fontSize: "1.6rem",
              color: "var(--primary)",
            }}>
              bb
            </span>
            <span style={{ color: "var(--muted)", marginLeft: 18, fontSize: 15 }}>
              &copy; {new Date().getFullYear()} bb dating, crafted on kindness
            </span>
          </div>
          <nav className="footer-links" style={{ display: "flex", gap: 34, fontWeight: 500 }}>
            <Link to="/" className="footer-link">Home</Link>
            <Link to="/matches" className="footer-link">Matches</Link>
            <Link to="/messages" className="footer-link">Messages</Link>
            <Link to="/admin" className="footer-link">Admin</Link>
            <Link to="/profile/me" className="footer-link">My Profile</Link>
          </nav>
        </div>
      </footer>
    </main>
  );
}