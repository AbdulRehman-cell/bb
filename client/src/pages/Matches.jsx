import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function ProfileCard({ user }) {
  return (
    <article className="card" style={{ position: "relative" }}>
      <div
        className="profile-avatar"
        style={{
          width: 120,
          height: 120,
          borderRadius: "50%",
          overflow: "hidden",
          marginBottom: 16,
          boxShadow: "inset 0 0 12px rgba(0,0,0,0.1)",
          border: "1px solid var(--border)",
          background:
            "linear-gradient(45deg, rgba(230,141,127,0.15) 25%, transparent 25%), linear-gradient(-45deg, rgba(230,141,127,0.15) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(230,141,127,0.15) 75%), linear-gradient(-45deg, transparent 75%, rgba(230,141,127,0.15) 75%)",
          backgroundSize: "16px 16px",
          backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px"
        }}
      >
        <img
          src={user.avatarUrl || "https://picsum.photos/seed/fallback/120/120"}
          alt={`Avatar of ${user.fullName || "user"}`}
          width={120}
          height={120}
          style={{ objectFit: "cover", width: "100%", height: "100%" }}
          loading="lazy"
        />
      </div>
      <h3 style={{ fontFamily: '"Dela Gothic One", sans-serif', fontWeight: 700, fontSize: "1.5rem", marginBottom: 8, color: "var(--primary)" }}>
        {user.fullName || "Unnamed"}
      </h3>
      <p style={{ color: "var(--muted)", fontWeight: 500, fontSize: "0.9rem", marginBottom: 8 }}>
        {user.location || "Unknown location"}
      </p>
      <p style={{ color: "var(--text)", fontWeight: 400, fontSize: "0.9rem", minHeight: 48 }}>
        {(user.bio || "").slice(0, 100)}
        {user.bio && user.bio.length > 100 ? "…" : ""}
      </p>
      <Link to={`/profile/${user._id}`} className="btn btn-secondary" style={{ marginTop: 16, display: "inline-block" }}>
        View Profile
      </Link>
    </article>
  );
}

function Matches() {
  const [matches, setMatches] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [loadingProfiles, setLoadingProfiles] = useState(true);
  const [errorMatches, setErrorMatches] = useState(null);
  const [errorProfiles, setErrorProfiles] = useState(null);
  const [user, setUser] = useState(null); // logged-in user data
  const navigate = useNavigate();

  useEffect(() => {
    // fetch logged-in user info (assumed endpoint)
    async function fetchUser() {
      try {
        const res = await axios.get("/api/users/me");
        setUser(res.data);
      } catch {
        setUser(null);
      }
    }
    fetchUser();
  }, []);

  useEffect(() => {
    if (!user) return;

    setLoadingMatches(true);
    setErrorMatches(null);
    // Get matches for current user
    axios
      .get("/api/matches")
      .then(({ data }) => {
        // Filter matches to those where user is userA or userB
        const myMatches = data.filter(
          (m) => m.userA === user._id || m.userB === user._id,
        );
        setMatches(myMatches);
      })
      .catch(() => {
        setErrorMatches("Failed to load matches");
      })
      .finally(() => setLoadingMatches(false));
  }, [user]);

  useEffect(() => {
    setLoadingProfiles(true);
    setErrorProfiles(null);

    // Fetch all users for browsing new connections
    // We'll filter out self and already matched users client-side
    axios
      .get("/api/users")
      .then(({ data }) => {
        setProfiles(data);
      })
      .catch(() => {
        setErrorProfiles("Failed to load profiles");
      })
      .finally(() => setLoadingProfiles(false));
  }, []);

  function isMatchedWith(userId) {
    return matches.some((m) => m.userA === userId || m.userB === userId);
  }

  function canMatch(candidateId) {
    // Cannot match with self or existing matches
    return user && candidateId !== user._id && !isMatchedWith(candidateId);
  }

  const [isMatching, setIsMatching] = useState(false);
  const [matchError, setMatchError] = useState(null);

  async function handleMakeMatch(candidateId) {
    if (!user) return;
    if (!canMatch(candidateId)) return;

    setIsMatching(true);
    setMatchError(null);

    try {
      // Create new match record between user and candidate
      await axios.post("/api/matches", {
        userA: user._id,
        userB: candidateId,
        matchedAt: new Date().toISOString(),
      });

      // Update local matches state
      setMatches((prev) => [
        ...prev,
        { userA: user._id, userB: candidateId, matchedAt: new Date().toISOString() },
      ]);
    } catch {
      setMatchError("Could not create match. Try again.");
    } finally {
      setIsMatching(false);
    }
  }

  return (
    <main className="container" style={{ paddingTop: 72, paddingBottom: 72, color: "var(--text)" }}>
      {/* Page hero */}
      <section className="section section-head" style={{ maxWidth: 800, marginLeft: "auto", marginRight: "auto", textAlign: "center" }}>
        <h1 style={{ fontFamily: "'Dela Gothic One', sans-serif", fontWeight: 700, fontSize: "clamp(2.8rem, 5vw, 4.2rem)", marginBottom: 8 }}>
          Your <span className="gradient-text">Matches</span> & New Connections
        </h1>
        <p style={{ fontWeight: 500, fontSize: "clamp(1rem, 2vw, 1.12rem)", color: "var(--muted)" }}>
          Explore your current matches, or discover new people nearby ready to mingle.
        </p>
      </section>

      {/* My Matches */}
      <section className="section" style={{ maxWidth: 800, marginLeft: "auto", marginRight: "auto" }}>
        <h2 style={{ fontFamily: "'Dela Gothic One', sans-serif", fontWeight: 700, fontSize: "clamp(2rem, 3vw, 2.8rem)", marginBottom: 12, position: "relative" }}>
          Current Matches
          <svg
            height="22"
            width="116"
            viewBox="0 0 116 22"
            fill="none"
            aria-hidden="true"
            style={{ position: "absolute", bottom: -6, left: 0 }}
          >
            <path
              d="M3 19 C22 6, 43 18, 65 7 S 112 18, 112 19"
              stroke="#E2BBA6"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </h2>

        {loadingMatches && <p style={{ color: "var(--muted)" }}>Loading matches…</p>}
        {errorMatches && <p style={{ color: "var(--primary)" }}>{errorMatches}</p>}

        {!loadingMatches && matches.length === 0 && (
          <p style={{ color: "var(--muted)" }}>
            You have no matches yet. Connect with people below or update your profile to get noticed!
          </p>
        )}

        <div className="grid grid-3" style={{ marginTop: 24, gap: 24 }}>
          {matches.map((m) => {
            const otherUserId = m.userA === user?._id ? m.userB : m.userA;
            const profile = profiles.find((p) => p._id === otherUserId);
            if (!profile) return null;
            return <ProfileCard key={otherUserId} user={profile} />;
          })}
        </div>
      </section>

      {/* Browse New Connections */}
      <section className="section" style={{ maxWidth: 800, marginLeft: "auto", marginRight: "auto" }}>
        <h2 style={{ fontFamily: "'Dela Gothic One', sans-serif", fontWeight: 700, fontSize: "clamp(2rem, 3vw, 2.8rem)", marginBottom: 12, position: "relative" }}>
          Browse Nearby Singles
          <svg
            height="22"
            width="116"
            viewBox="0 0 116 22"
            fill="none"
            aria-hidden="true"
            style={{ position: "absolute", bottom: -6, left: 0 }}
          >
            <path
              d="M3 19 C22 6, 43 18, 65 7 S 112 18, 112 19"
              stroke="#E2BBA6"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </h2>

        {loadingProfiles && <p style={{ color: "var(--muted)" }}>Loading profiles…</p>}
        {errorProfiles && <p style={{ color: "var(--primary)" }}>{errorProfiles}</p>}

        {!loadingProfiles && profiles.length === 0 && (
          <p style={{ color: "var(--muted)" }}>No users found nearby. Check back later!</p>
        )}

        <div className="grid grid-4" style={{ marginTop: 24, gap: 24 }}>
          {profiles
            .filter((p) => canMatch(p._id))
            .map((profile) => (
              <article className="card" key={profile._id}>
                <ProfileCard user={profile} />
                <button
                  disabled={isMatching}
                  onClick={() => handleMakeMatch(profile._id)}
                  className="btn btn-primary"
                  style={{ width: "100%", marginTop: 16 }}
                  aria-disabled={isMatching}
                  aria-label={`Connect with ${profile.fullName}`}
                >
                  Connect
                </button>
              </article>
            ))}
        </div>
        {matchError && (
          <p style={{ color: "var(--primary)", marginTop: 12, fontWeight: 500 }}>
            {matchError}
          </p>
        )}
      </section>

      {/* How to Get the Most */}
      <section className="section" style={{ maxWidth: 800, marginLeft: "auto", marginRight: "auto" }}>
        <h2 style={{ fontFamily: "'Dela Gothic One', sans-serif", fontWeight: 700, fontSize: "clamp(2rem, 3vw, 2.8rem)", marginBottom: 16, position: "relative" }}>
          Tips for Better Matches
          <svg
            height="22"
            width="116"
            viewBox="0 0 116 22"
            fill="none"
            aria-hidden="true"
            style={{ position: "absolute", bottom: -6, left: 0 }}
          >
            <path
              d="M3 19 C22 6, 43 18, 65 7 S 112 18, 112 19"
              stroke="#E2BBA6"
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </h2>
        <ol style={{ paddingLeft: 24, fontWeight: 500, color: "var(--text)", fontSize: "1rem", lineHeight: 1.6 }}>
          <li style={{ marginBottom: 16 }}>
            <span className="step-num" style={{ backgroundColor: "var(--primary)", color: "white", padding: "0 12px", borderRadius: 9999, fontWeight: 700, marginRight: 12 }}>
              1
            </span>
            Complete your profile with recent photos and a warm bio.
          </li>
          <li style={{ marginBottom: 16 }}>
            <span className="step-num" style={{ backgroundColor: "var(--primary)", color: "white", padding: "0 12px", borderRadius: 9999, fontWeight: 700, marginRight: 12 }}>
              2
            </span>
            Be proactive: browse, connect & message to spark chemistry.
          </li>
          <li style={{ marginBottom: 16 }}>
            <span className="step-num" style={{ backgroundColor: "var(--primary)", color: "white", padding: "0 12px", borderRadius: 9999, fontWeight: 700, marginRight: 12 }}>
              3
            </span>
            Keep conversations playful, respectful, and authentic.
          </li>
        </ol>
      </section>
    </main>
  );
}

export default Matches;