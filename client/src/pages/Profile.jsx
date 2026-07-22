import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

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
        stroke="var(--border)"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export default function Profile() {
  const { userId } = useParams();
  const navigate = useNavigate();

  // 'me' means current user editable
  const isOwnProfile = userId === "me";

  // Local state
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  // Form fields to edit if own profile
  const [formData, setFormData] = useState({
    fullName: "",
    bio: "",
    location: "",
    avatarUrl: ""
  });

  // Validation errors
  const [validationErrors, setValidationErrors] = useState({});

  // Fetch user profile data
  useEffect(() => {
    let idToFetch = userId;
    if (isOwnProfile) {
      // API should handle "me" or we fallback to this endpoint that returns current user
      idToFetch = "me";
    }
    setLoading(true);
    setError("");
    axios
      .get(`/api/users/${idToFetch}`)
      .then((res) => {
        setUser(res.data);
        if (isOwnProfile) {
          setFormData({
            fullName: res.data.fullName || "",
            bio: res.data.bio || "",
            location: res.data.location || "",
            avatarUrl: res.data.avatarUrl || ""
          });
        }
      })
      .catch(() => {
        setError("Profile not found or failed to load. Please try again.");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [userId, isOwnProfile]);

  // Form validation
  function validate(data) {
    const errs = {};
    if (!data.fullName.trim()) errs.fullName = "Full name is required.";
    else if (data.fullName.length > 60)
      errs.fullName = "Full name must be 60 characters or fewer.";
    if (data.bio.length > 260)
      errs.bio = "Bio cannot exceed 260 characters.";
    if (data.location.length > 60)
      errs.location = "Location must be 60 characters or fewer.";
    if (data.avatarUrl && !/^https?:\/\/\S+\.(jpg|jpeg|png|gif|webp)$/i.test(data.avatarUrl)) {
      errs.avatarUrl = "Avatar URL must link to an image (jpg, png, gif, webp).";
    }
    return errs;
  }

  // Handle input changes
  function onChange(e) {
    setFormData((f) => ({ ...f, [e.target.name]: e.target.value }));
    setValidationErrors((ve) => ({ ...ve, [e.target.name]: "" }));
    setSaveError("");
  }

  // Save edited profile
  async function onSave(e) {
    e.preventDefault();
    const errs = validate(formData);
    if (Object.keys(errs).length) {
      setValidationErrors(errs);
      return;
    }
    setSaving(true);
    setSaveError("");
    try {
      const res = await axios.put(`/api/users/${user._id}`, {
        fullName: formData.fullName.trim(),
        bio: formData.bio.trim(),
        location: formData.location.trim(),
        avatarUrl: formData.avatarUrl.trim()
      });
      setUser(res.data);
      // Reflect new data in form as well
      setFormData({
        fullName: res.data.fullName || "",
        bio: res.data.bio || "",
        location: res.data.location || "",
        avatarUrl: res.data.avatarUrl || ""
      });
    } catch {
      setSaveError("Failed to save profile. Please check your inputs and try again.");
    } finally {
      setSaving(false);
    }
  }

  // Avatar fallback image URL
  const avatarFallback = "https://picsum.photos/seed/default-avatar/160/160";

  return (
    <main style={{ background: "var(--bg)", flexGrow: 1, paddingBottom: 72 }}>
      <section className="hero" style={{ paddingTop: 72, paddingBottom: 56 }}>
        <div className="container" style={{ maxWidth: 600, textAlign: "center" }}>
          <span className="eyebrow" style={{ color: "var(--muted)", letterSpacing: "0.12em" }}>
            PROFILE
          </span>
          <h1
            style={{
              fontFamily: '"Dela Gothic One", sans-serif',
              fontWeight: 700,
              fontSize: "clamp(2.8rem, 5vw, 4.2rem)",
              lineHeight: 1.07,
              color: "var(--primary)",
              marginTop: 12,
              marginBottom: 8,
              position: "relative",
              display: "inline-block"
            }}
          >
            {isOwnProfile ? (
              <>Your <span className="gradient-text">Dating Profile</span></>
            ) : (
              <>Meet <span className="gradient-text">{user?.fullName ?? "User"}</span></>
            )}
            <AccentLine style={{ position: "absolute", bottom: -8, left: 0, right: 0, margin: "auto" }} />
          </h1>
          <p
            style={{
              color: "var(--muted)",
              fontWeight: 500,
              fontSize: "clamp(1rem, 2vw, 1.12rem)",
              maxWidth: 480,
              margin: "0 auto"
            }}
          >
            {isOwnProfile
              ? "Update your info to help others find and connect with you."
              : "Discover more about this member — who they are and what they love."}
          </p>
        </div>
      </section>

      {/* Profile Info Section */}
      <section
        className="section"
        style={{
          maxWidth: 800,
          margin: "0 auto",
          background:
            "linear-gradient(45deg, var(--surface) 25%, var(--surface-2) 75%)",
          boxShadow:
            "0 8px 20px rgba(227, 93, 79, 0.15), inset 0 0 32px 4px rgba(255, 228, 194, 0.3)",
          borderRadius: 16,
          position: "relative",
          overflow: "hidden"
        }}
      >
        <header className="section-head" style={{ textAlign: "center", paddingBottom: 24, position: "relative" }}>
          <h2
            style={{
              fontFamily: '"Dela Gothic One", sans-serif',
              fontWeight: 700,
              fontSize: "clamp(2rem, 3vw, 2.8rem)",
              color: "var(--primary)",
              display: "inline-block",
              position: "relative"
            }}
          >
            {isOwnProfile ? "Your Story" : `${user?.fullName ?? "Profile"}’s Story`}
            <AccentLine className="accent-line" style={{ position: "absolute", bottom: -8, left: 0 }} />
          </h2>
        </header>

        {loading ? (
          <p style={{ textAlign: "center", color: "var(--muted)" }}>Loading profile…</p>
        ) : error ? (
          <p role="alert" style={{ color: "var(--primary)" }}>
            {error}
          </p>
        ) : (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "160px 1fr",
                gap: 32,
                alignItems: "start"
              }}
            >
              <div
                style={{
                  borderRadius: "50%",
                  overflow: "hidden",
                  boxShadow:
                    "0 6px 20px rgba(227, 93, 79, 0.44), inset 2px 2px 5px rgba(255, 228, 194, 0.7)",
                  width: 160,
                  height: 160,
                  flexShrink: 0,
                  background:
                    "repeating-linear-gradient(45deg, rgba(227,93,79,0.1) 0 4px, transparent 4px 8px)"
                }}
              >
                <img
                  src={user?.avatarUrl || avatarFallback}
                  alt={`${user?.fullName || "User"}'s avatar`}
                  width={160}
                  height={160}
                  style={{ objectFit: "cover", width: "100%", height: "100%" }}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = avatarFallback;
                  }}
                  loading="lazy"
                />
              </div>

              <div>
                {isOwnProfile ? (
                  <form onSubmit={onSave} noValidate>
                    <label
                      htmlFor="fullName"
                      style={{
                        display: "block",
                        fontWeight: 700,
                        marginBottom: 8,
                        marginTop: 12,
                        fontSize: "clamp(1rem, 2vw, 1.12rem)",
                        color: "var(--text)"
                      }}
                    >
                      Full Name <span style={{ color: "var(--primary)" }}>*</span>
                    </label>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      value={formData.fullName}
                      onChange={onChange}
                      disabled={saving}
                      maxLength={60}
                      required
                      aria-invalid={validationErrors.fullName ? "true" : "false"}
                      aria-describedby={validationErrors.fullName ? "fullName-error" : undefined}
                      style={{
                        width: "100%",
                        padding: 12,
                        borderRadius: 12,
                        border: validationErrors.fullName
                          ? "2px solid var(--primary)"
                          : "1px solid var(--border)",
                        fontSize: "clamp(1rem, 2vw, 1.12rem)",
                        fontFamily: '"Inter", sans-serif',
                        color: "var(--text)",
                        boxShadow: "inset 0 2px 4px rgba(0,0,0,0.05)"
                      }}
                    />
                    {validationErrors.fullName && (
                      <p id="fullName-error" style={{ color: "var(--primary)", marginTop: 4 }}>
                        {validationErrors.fullName}
                      </p>
                    )}

                    <label
                      htmlFor="bio"
                      style={{
                        display: "block",
                        fontWeight: 700,
                        marginBottom: 8,
                        marginTop: 20,
                        fontSize: "clamp(1rem, 2vw, 1.12rem)",
                        color: "var(--text)"
                      }}
                    >
                      About Me (Bio)
                    </label>
                    <textarea
                      id="bio"
                      name="bio"
                      value={formData.bio}
                      onChange={onChange}
                      disabled={saving}
                      rows={5}
                      maxLength={260}
                      aria-invalid={validationErrors.bio ? "true" : "false"}
                      aria-describedby={validationErrors.bio ? "bio-error" : undefined}
                      style={{
                        width: "100%",
                        padding: 12,
                        borderRadius: 12,
                        border: validationErrors.bio
                          ? "2px solid var(--primary)"
                          : "1px solid var(--border)",
                        fontSize: "clamp(1rem, 2vw, 1.12rem)",
                        fontFamily: '"Inter", sans-serif',
                        color: "var(--text)",
                        boxShadow: "inset 0 2px 4px rgba(0,0,0,0.05)",
                        resize: "vertical"
                      }}
                    />
                    {validationErrors.bio && (
                      <p id="bio-error" style={{ color: "var(--primary)", marginTop: 4 }}>
                        {validationErrors.bio}
                      </p>
                    )}
                    <p style={{ color: "var(--muted)", marginTop: 4, fontSize: "0.85rem" }}>
                      {formData.bio.length}/260 characters
                    </p>

                    <label
                      htmlFor="location"
                      style={{
                        display: "block",
                        fontWeight: 700,
                        marginBottom: 8,
                        marginTop: 20,
                        fontSize: "clamp(1rem, 2vw, 1.12rem)",
                        color: "var(--text)"
                      }}
                    >
                      Location
                    </label>
                    <input
                      type="text"
                      id="location"
                      name="location"
                      value={formData.location}
                      onChange={onChange}
                      disabled={saving}
                      maxLength={60}
                      aria-invalid={validationErrors.location ? "true" : "false"}
                      aria-describedby={validationErrors.location ? "location-error" : undefined}
                      style={{
                        width: "100%",
                        padding: 12,
                        borderRadius: 12,
                        border: validationErrors.location
                          ? "2px solid var(--primary)"
                          : "1px solid var(--border)",
                        fontSize: "clamp(1rem, 2vw, 1.12rem)",
                        fontFamily: '"Inter", sans-serif',
                        color: "var(--text)",
                        boxShadow: "inset 0 2px 4px rgba(0,0,0,0.05)"
                      }}
                    />
                    {validationErrors.location && (
                      <p id="location-error" style={{ color: "var(--primary)", marginTop: 4 }}>
                        {validationErrors.location}
                      </p>
                    )}

                    <label
                      htmlFor="avatarUrl"
                      style={{
                        display: "block",
                        fontWeight: 700,
                        marginBottom: 8,
                        marginTop: 20,
                        fontSize: "clamp(1rem, 2vw, 1.12rem)",
                        color: "var(--text)"
                      }}
                    >
                      Avatar Image URL
                    </label>
                    <input
                      type="url"
                      id="avatarUrl"
                      name="avatarUrl"
                      placeholder="https://example.com/avatar.jpg"
                      value={formData.avatarUrl}
                      onChange={onChange}
                      disabled={saving}
                      maxLength={255}
                      aria-invalid={validationErrors.avatarUrl ? "true" : "false"}
                      aria-describedby={validationErrors.avatarUrl ? "avatarUrl-error" : undefined}
                      style={{
                        width: "100%",
                        padding: 12,
                        borderRadius: 12,
                        border: validationErrors.avatarUrl
                          ? "2px solid var(--primary)"
                          : "1px solid var(--border)",
                        fontSize: "clamp(1rem, 2vw, 1.12rem)",
                        fontFamily: '"Inter", sans-serif',
                        color: "var(--text)",
                        boxShadow: "inset 0 2px 4px rgba(0,0,0,0.05)"
                      }}
                    />
                    {validationErrors.avatarUrl && (
                      <p id="avatarUrl-error" style={{ color: "var(--primary)", marginTop: 4 }}>
                        {validationErrors.avatarUrl}
                      </p>
                    )}
                    <p style={{ color: "var(--muted)", marginTop: 4, fontSize: "0.85rem" }}>
                      Must be a direct link to a JPG, PNG, GIF, or WEBP image.
                    </p>

                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={saving}
                      style={{
                        marginTop: 32,
                        width: "100%",
                        fontWeight: 700,
                        fontSize: "clamp(1rem, 2vw, 1.12rem)"
                      }}
                    >
                      {saving ? "Saving…" : "Save Profile"}
                    </button>
                    {saveError && (
                      <p role="alert" style={{ color: "var(--primary)", marginTop: 12, fontWeight: 600 }}>
                        {saveError}
                      </p>
                    )}
                  </form>
                ) : (
                  <>
                    <h3
                      style={{
                        fontFamily: '"Dela Gothic One", sans-serif',
                        fontWeight: 700,
                        fontSize: "clamp(1.3rem, 2vw, 1.8rem)",
                        color: "var(--primary)",
                        marginBottom: 12,
                        marginTop: 0
                      }}
                    >
                      About
                    </h3>
                    <p
                      style={{
                        fontSize: "clamp(1rem, 2vw, 1.12rem)",
                        lineHeight: 1.6,
                        color: "var(--text)",
                        whiteSpace: "pre-line",
                        marginBottom: 32,
                        minHeight: 100
                      }}
                    >
                      {user?.bio ? user.bio : "This member hasn't shared their story yet."}
                    </p>

                    <dl
                      style={{
                        display: "grid",
                        gridTemplateColumns: "auto 1fr",
                        gap: "12px 16px",
                        fontSize: "clamp(1rem, 2vw, 1.12rem)",
                        color: "var(--text)"
                      }}
                    >
                      <dt
                        style={{
                          fontWeight: 700,
                          color: "var(--primary)"
                        }}
                      >
                        Location:
                      </dt>
                      <dd>{user?.location || "Not specified"}</dd>
                    </dl>
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </section>

      {/* Recent Activity Section */}
      {isOwnProfile && (
        <section className="section" style={{ maxWidth: 800, margin: "0 auto", marginTop: 56 }}>
          <header className="section-head" style={{ textAlign: "center", paddingBottom: 24 }}>
            <h2
              style={{
                fontFamily: '"Dela Gothic One", sans-serif',
                fontWeight: 700,
                fontSize: "clamp(2rem, 3vw, 2.8rem)",
                color: "var(--secondary)",
                display: "inline-block",
                position: "relative"
              }}
            >
              Your Latest Connections
              <AccentLine style={{ position: "absolute", bottom: -8, left: 0 }} />
            </h2>
            <p style={{ color: "var(--muted)", fontWeight: 500, marginTop: 8 }}>
              Quick links to your most recent conversations and matches.
            </p>
          </header>
          {/* Since we have no props or context for matches/messages here, link to Matches and Messages */}
          <div style={{ display: "flex", justifyContent: "center", gap: 24 }}>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => navigate("/matches")}
              style={{ minWidth: 140 }}
            >
              See Matches
            </button>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => navigate("/messages")}
              style={{ minWidth: 140 }}
            >
              View Messages
            </button>
          </div>
        </section>
      )}

      {/* Security & Account Section */}
      {isOwnProfile && (
        <section className="section" style={{ maxWidth: 800, margin: "0 auto", marginTop: 56 }}>
          <header className="section-head" style={{ textAlign: "center", paddingBottom: 24 }}>
            <h2
              style={{
                fontFamily: '"Dela Gothic One", sans-serif',
                fontWeight: 700,
                fontSize: "clamp(2rem, 3vw, 2.8rem)",
                color: "var(--accent)",
                display: "inline-block",
                position: "relative"
              }}
            >
              Security & Settings
              <AccentLine style={{ position: "absolute", bottom: -8, left: 0 }} />
            </h2>
            <p style={{ color: "var(--muted)", fontWeight: 500, marginTop: 8 }}>
              Manage your account security and preferences.
            </p>
          </header>
          <div
            className="card"
            style={{
              padding: 24,
              borderRadius: 16,
              border: `1px solid var(--border)`,
              boxShadow: "0 8px 20px rgba(103, 152, 169, 0.1)",
              fontSize: "clamp(1rem, 2vw, 1.12rem)",
              color: "var(--text)"
            }}
          >
            <p style={{ marginBottom: 16 }}>
              For security reasons, you cannot change your email or password here. Use the dedicated security panel on your dashboard.
            </p>
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => alert("Redirect to security settings (not yet implemented)")}
              style={{ fontWeight: 700, color: "var(--accent)", borderRadius: 24 }}
            >
              Go to Security Settings
            </button>
          </div>
        </section>
      )}
    </main>
  );
}