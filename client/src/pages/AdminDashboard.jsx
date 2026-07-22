import React, { useEffect, useState } from "react";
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

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [errorUsers, setErrorUsers] = useState(null);
  const [processingUser, setProcessingUser] = useState(false);
  const [userError, setUserError] = useState(null);
  const [stats, setStats] = useState(null);
  const [loadingStats, setLoadingStats] = useState(false);
  const [errorStats, setErrorStats] = useState(null);

  // Permissions and authentication are assumed to be handled globally;
  // here we assume the user is admin and show page accordingly.

  // Fetch all users
  useEffect(() => {
    async function fetchUsers() {
      try {
        setLoadingUsers(true);
        setErrorUsers(null);
        const { data } = await axios.get("/api/users");
        setUsers(data);
      } catch (err) {
        setErrorUsers("Failed to load users.");
      } finally {
        setLoadingUsers(false);
      }
    }
    fetchUsers();
  }, []);

  // Fetch stats: total users, total matches, total messages
  useEffect(() => {
    async function fetchStats() {
      try {
        setLoadingStats(true);
        setErrorStats(null);
        const [usersRes, matchesRes, messagesRes] = await Promise.all([
          axios.get("/api/users"),
          axios.get("/api/matches"),
          axios.get("/api/messages"),
        ]);
        setStats({
          totalUsers: usersRes.data.length,
          totalMatches: matchesRes.data.length,
          totalMessages: messagesRes.data.length,
        });
      } catch (err) {
        setErrorStats("Failed to load statistics.");
      } finally {
        setLoadingStats(false);
      }
    }
    fetchStats();
  }, []);

  // Ban or Unban a user
  async function toggleBanUser(user) {
    setUserError(null);
    setProcessingUser(true);
    try {
      await axios.put(`/api/users/${user._id}`, {
        isBanned: !user.isBanned,
      });
      setUsers((prev) =>
        prev.map((u) =>
          u._id === user._id ? { ...u, isBanned: !u.isBanned } : u
        )
      );
      if (selectedUser?._id === user._id) {
        setSelectedUser((prev) => ({ ...prev, isBanned: !prev.isBanned }));
      }
    } catch (err) {
      setUserError("Could not update ban status. Please try again.");
    } finally {
      setProcessingUser(false);
    }
  }

  // Make or revoke admin
  async function toggleAdmin(user) {
    setUserError(null);
    setProcessingUser(true);
    try {
      await axios.put(`/api/users/${user._id}`, {
        isAdmin: !user.isAdmin,
      });
      setUsers((prev) =>
        prev.map((u) =>
          u._id === user._id ? { ...u, isAdmin: !u.isAdmin } : u
        )
      );
      if (selectedUser?._id === user._id) {
        setSelectedUser((prev) => ({ ...prev, isAdmin: !prev.isAdmin }));
      }
    } catch (err) {
      setUserError("Could not update admin status. Please try again.");
    } finally {
      setProcessingUser(false);
    }
  }

  // Delete user
  async function deleteUser(user) {
    if (
      !window.confirm(
        `Are you sure you want to permanently delete user "${user.fullName}"? This action cannot be undone.`
      )
    ) {
      return;
    }
    setUserError(null);
    setProcessingUser(true);
    try {
      await axios.delete(`/api/users/${user._id}`);
      setUsers((prev) => prev.filter((u) => u._id !== user._id));
      if (selectedUser?._id === user._id) {
        setSelectedUser(null);
      }
    } catch (err) {
      setUserError("Failed to delete user. Please try again.");
    } finally {
      setProcessingUser(false);
    }
  }

  // User Detail Panel JSX
  function UserDetail() {
    if (!selectedUser) {
      return (
        <section className="section" aria-label="No user selected">
          <p style={{ fontStyle: "italic", color: "var(--muted)" }}>
            Select a user to view details and management options.
          </p>
        </section>
      );
    }

    const {
      fullName = "",
      email = "",
      bio = "",
      avatarUrl = "",
      location = "",
      isAdmin = false,
      isBanned = false,
      createdAt = "",
    } = selectedUser;

    return (
      <section className="section" aria-label={`Details for user ${fullName}`}>
        <h3 className="section-head" style={{ marginBottom: 16 }}>
          Manage User Profile
          <AccentLine className="accent-line" />
        </h3>
        <div className="card" style={{ padding: 24, maxWidth: 480 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 24,
              marginBottom: 24,
            }}
          >
            <img
              src={avatarUrl || "https://picsum.photos/seed/avatar/80/80"}
              alt={`Avatar of ${fullName}`}
              style={{
                width: 80,
                height: 80,
                borderRadius: "50%",
                boxShadow:
                  "inset 0 2px 3px 0 rgba(255 255 255 / 0.3), 0 4px 8px rgba(226,187,166,0.12)",
              }}
            />
            <div style={{ flexGrow: 1 }}>
              <h4
                style={{
                  fontFamily: '"Dela Gothic One", sans-serif',
                  fontWeight: 700,
                  fontSize: "1.6rem",
                  margin: 0,
                  color: "var(--primary)",
                }}
              >
                {fullName}
              </h4>
              <p
                style={{ marginTop: 4, fontWeight: 500, color: "var(--muted)" }}
              >
                {email.toLowerCase()}
              </p>
              <p
                style={{
                  marginTop: 4,
                  fontSize: "0.875rem",
                  fontWeight: 500,
                  fontStyle: "italic",
                  color: isBanned ? "var(--primary-hover)" : "var(--muted)",
                  userSelect: "none",
                }}
              >
                {isBanned ? "BANNED" : "Active"}
              </p>
            </div>
          </div>
          <p style={{ marginBottom: 16, color: "var(--text)" }}>
            <strong>Location:</strong> {location || "Not specified"}
          </p>
          <p
            style={{
              whiteSpace: "pre-wrap",
              lineHeight: 1.4,
              marginBottom: 24,
              color: "var(--text)",
            }}
          >
            {bio || "No user bio available."}
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn btn-primary"
              disabled={processingUser}
              onClick={() => toggleBanUser(selectedUser)}
              aria-pressed={isBanned}
            >
              {isBanned ? "Reinstate User" : "Ban User"}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={processingUser}
              onClick={() => toggleAdmin(selectedUser)}
              aria-pressed={isAdmin}
            >
              {isAdmin ? "Revoke Admin" : "Make Admin"}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => deleteUser(selectedUser)}
              disabled={processingUser}
              style={{ color: "var(--primary-hover)" }}
            >
              Delete
            </button>
          </div>
          {userError && (
            <p
              role="alert"
              style={{ color: "var(--primary-hover)", marginTop: 16 }}
            >
              {userError}
            </p>
          )}
          <p
            style={{
              fontSize: "0.8rem",
              marginTop: 20,
              color: "var(--muted)",
              userSelect: "none",
            }}
          >
            Joined{" "}
            {new Date(createdAt).toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </p>
        </div>
      </section>
    );
  }

  return (
    <main
      className="container"
      style={{ flexGrow: 1, paddingTop: 72, paddingBottom: 72 }}
      aria-label="Admin Dashboard"
    >
      <section className="hero" style={{ marginBottom: 64 }}>
        <div className="container" style={{ maxWidth: 800, textAlign: "center" }}>
          <span className="eyebrow" style={{ color: "var(--muted)" }}>
            Administrator Panel
          </span>
          <h1
            style={{
              fontFamily: '"Dela Gothic One", sans-serif',
              fontWeight: 700,
              fontSize: "clamp(2.8rem,5vw,4.2rem)",
              color: "var(--primary)",
              marginTop: 12,
            }}
          >
            Manage Users, Profiles, and Platform <span className="gradient-text">Health</span>
          </h1>
          <p
            className="hero-subtitle"
            style={{
              maxWidth: 500,
              margin: "16px auto 0",
              color: "var(--text)",
              fontWeight: 500,
            }}
          >
            Your hub to approve, moderate, and oversee our welcoming community.
            Ensure a safe and vibrant dating experience for all.
          </p>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="section" aria-label="Platform statistics">
        <h2 className="section-head" style={{ marginBottom: 24 }}>
          Platform Stats
          <AccentLine className="accent-line" />
        </h2>
        {loadingStats ? (
          <p>Loading statistics...</p>
        ) : errorStats ? (
          <p style={{ color: "var(--primary-hover)" }}>{errorStats}</p>
        ) : stats ? (
          <div className="stats" style={{ maxWidth: 480, display: "flex", gap: 48 }}>
            <div>
              <div className="stat-value" style={{ color: "var(--primary)" }}>
                {stats.totalUsers}
              </div>
              <div className="stat-label">Active Users</div>
            </div>
            <div>
              <div className="stat-value" style={{ color: "var(--secondary)" }}>
                {stats.totalMatches}
              </div>
              <div className="stat-label">Confirmed Matches</div>
            </div>
            <div>
              <div className="stat-value" style={{ color: "var(--accent)" }}>
                {stats.totalMessages}
              </div>
              <div className="stat-label">Messages Sent</div>
            </div>
          </div>
        ) : null}
      </section>

      {/* USER MANAGEMENT */}
      <section className="section" aria-label="User management panel">
        <h2 className="section-head" style={{ marginBottom: 24 }}>
          Users & Profiles
          <AccentLine className="accent-line" />
        </h2>
        <div
          style={{
            display: "flex",
            gap: 32,
            flexWrap: "wrap",
            justifyContent: "space-between",
            maxWidth: 1200,
          }}
        >
          {/* User List */}
          <div
            style={{
              flex: "1 1 320px",
              maxHeight: 520,
              overflowY: "auto",
              border: "1px solid var(--border)",
              borderRadius: 12,
              background: "var(--surface)",
              boxShadow:
                "0 6px 15px rgba(226,187,166,0.12),inset 0 0 0 1px rgba(255,255,255,0.9)",
            }}
            aria-label="User list for administration"
          >
            {loadingUsers ? (
              <p style={{ padding: 16 }}>Loading users...</p>
            ) : errorUsers ? (
              <p style={{ padding: 16, color: "var(--primary-hover)" }}>
                {errorUsers}
              </p>
            ) : users.length === 0 ? (
              <p style={{ padding: 16, fontStyle: "italic", color: "var(--muted)" }}>
                No users registered yet.
              </p>
            ) : (
              <ul
                style={{
                  listStyle: "none",
                  margin: 0,
                  padding: 0,
                }}
              >
                {users.map((user) => (
                  <li
                    key={user._id}
                    onClick={() => setSelectedUser(user)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedUser(user);
                      }
                    }}
                    aria-selected={selectedUser?._id === user._id}
                    style={{
                      cursor: "pointer",
                      padding: "12px 16px",
                      borderBottom: "1px solid var(--border)",
                      background:
                        selectedUser?._id === user._id
                          ? "var(--surface-2)"
                          : "transparent",
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                    }}
                  >
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: "50%",
                        backgroundImage:
                          `linear-gradient(
                          135deg,
                          rgba(255 228 194 / 0.3) 25%,
                          rgba(249 177 75 / 0.3) 75%
                        ), url(${user.avatarUrl || "https://picsum.photos/seed/avatar/44/44"})`,
                        backgroundSize: "cover",
                        boxShadow:
                          "inset 0 0 8px rgba(255 255 255 / 0.7), 0 0 6px rgba(0,0,0,0.1)",
                      }}
                      aria-hidden="true"
                    />
                    <div style={{ flexGrow: 1 }}>
                      <div
                        style={{
                          fontWeight: 700,
                          fontFamily: '"Dela Gothic One", sans-serif',
                          fontSize: "1rem",
                          color: user.isBanned ? "var(--primary-hover)" : "var(--primary)",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {user.fullName || "Unknown User"}
                      </div>
                      <div
                        style={{
                          fontSize: "0.85rem",
                          color: "var(--muted)",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          fontWeight: 500,
                        }}
                      >
                        {user.email?.toLowerCase() || "No email"}
                      </div>
                    </div>
                    <div
                      className="badge"
                      style={{
                        backgroundColor: user.isAdmin
                          ? "var(--primary)"
                          : "var(--surface-2)",
                        color: user.isAdmin ? "white" : "var(--muted)",
                        fontWeight: 700,
                        fontSize: "0.7rem",
                        userSelect: "none",
                      }}
                      aria-label={user.isAdmin ? "Administrator" : "Normal user"}
                    >
                      {user.isAdmin ? "ADMIN" : ""}
                    </div>
                    {user.isBanned && (
                      <div
                        className="badge"
                        style={{
                          backgroundColor: "var(--primary-hover)",
                          color: "white",
                          fontWeight: 700,
                          fontSize: "0.7rem",
                          marginLeft: 8,
                          userSelect: "none",
                        }}
                        aria-label="Banned user"
                      >
                        BANNED
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* User Detail + Actions */}
          <div style={{ flex: "1 1 400px" }}>
            <UserDetail />
          </div>
        </div>
      </section>

      {/* CONTENT MODERATION */}
      <section className="section" aria-label="Content moderation placeholder">
        <h2 className="section-head" style={{ marginBottom: 24 }}>
          Content Moderation
          <AccentLine className="accent-line" />
        </h2>
        <div
          className="card"
          style={{
            maxWidth: 800,
            padding: 24,
            background:
              "linear-gradient(135deg, rgba(255, 228, 194, 0.1), rgba(249, 177, 75, 0.1))",
            borderRadius: 16,
            boxShadow:
              "0 6px 15px rgba(226,187,166,0.12), inset 0 0 20px rgba(255,255,255,0.25)",
            color: "var(--muted)",
            fontWeight: 500,
            fontStyle: "italic",
            userSelect: "none",
          }}
        >
          <p>
            Coming soon: a comprehensive moderation toolbox for reviewing profiles,
            messages, and reports. Stay tuned to safeguard the community!
          </p>
        </div>
      </section>
    </main>
  );
}