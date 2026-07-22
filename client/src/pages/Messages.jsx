import React, { useEffect, useState, useRef } from "react";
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

function formatTime(dateIso) {
  try {
    const date = new Date(dateIso);
    return date.toLocaleString(undefined, {
      dateStyle: "short",
      timeStyle: "short",
      hour12: true,
    });
  } catch {
    return "";
  }
}

export default function Messages() {
  const [matches, setMatches] = useState([]);
  const [users, setUsers] = useState({});
  const [conversations, setConversations] = useState({}); // key: otherId, value: messages array
  const [activeChatUserId, setActiveChatUserId] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [loadingMatches, setLoadingMatches] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [errorMatches, setErrorMatches] = useState(null);
  const [errorMessages, setErrorMessages] = useState(null);
  const [sending, setSending] = useState(false);

  const messageEndRef = useRef(null);

  // Scroll chat to bottom smoothly upon messages change
  useEffect(() => {
    if (messageEndRef.current) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [conversations, activeChatUserId]);

  // Fetch current user id (simulate /profile/me loading)
  // We assume server provides /api/users/me => { _id, fullName,... }
  const [currentUserId, setCurrentUserId] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [errorUser, setErrorUser] = useState(null);

  useEffect(() => {
    async function fetchCurrentUser() {
      setLoadingUser(true);
      try {
        const res = await axios.get("/api/users/me");
        if (res.data && res.data._id) {
          setCurrentUserId(res.data._id);
          setLoadingUser(false);
        } else {
          setErrorUser("Failed to load current user.");
          setLoadingUser(false);
        }
      } catch (err) {
        setErrorUser("Network error loading current user.");
        setLoadingUser(false);
      }
    }
    fetchCurrentUser();
  }, []);

  // Fetch matches for current user, then fetch matched users details
  useEffect(() => {
    if (!currentUserId) return;
    setLoadingMatches(true);
    setErrorMatches(null);

    async function fetchMatchesAndUsers() {
      try {
        // Get matches where userA == currentUserId or userB == currentUserId
        const res = await axios.get("/api/matches");
        if (!Array.isArray(res.data)) {
          setErrorMatches("Invalid matches data.");
          setLoadingMatches(false);
          return;
        }
        const filteredMatches = res.data.filter(
          (m) => m.userA === currentUserId || m.userB === currentUserId
        );
        setMatches(filteredMatches);

        // Extract other user ids
        const otherUserIdsSet = new Set();
        for (const m of filteredMatches) {
          if (m.userA === currentUserId) otherUserIdsSet.add(m.userB);
          else if (m.userB === currentUserId) otherUserIdsSet.add(m.userA);
        }
        const otherUserIds = [...otherUserIdsSet];

        // Fetch user details for others
        const userPromises = otherUserIds.map((id) => axios.get(`/api/users/${id}`));
        const userResults = await Promise.allSettled(userPromises);

        const userMap = {};
        for (let i = 0; i < otherUserIds.length; i++) {
          if (
            userResults[i].status === "fulfilled" &&
            userResults[i].value.data &&
            userResults[i].value.data._id
          ) {
            userMap[otherUserIds[i]] = userResults[i].value.data;
          }
        }
        setUsers(userMap);

        // Auto-select first match if none selected
        if (otherUserIds.length > 0 && !activeChatUserId) {
          setActiveChatUserId(otherUserIds[0]);
        }

        setLoadingMatches(false);
      } catch (err) {
        setErrorMatches("Failed to load matches.");
        setLoadingMatches(false);
      }
    }

    fetchMatchesAndUsers();
  }, [currentUserId]);

  // Fetch conversation messages for active chat user
  useEffect(() => {
    if (!currentUserId || !activeChatUserId) return;

    setLoadingMessages(true);
    setErrorMessages(null);

    async function fetchMessages() {
      try {
        const res = await axios.get("/api/messages", {
          params: {
            // Get messages where (senderId == currentUserId AND receiverId == activeChatUserId)
            // OR (senderId == activeChatUserId AND receiverId == currentUserId)
            senderId: currentUserId,
            receiverId: activeChatUserId,
          },
        });

        // Filter msgs that match either way
        let msgs = [];
        if (Array.isArray(res.data)) {
          msgs = res.data.filter(
            (m) =>
              (m.senderId === currentUserId && m.receiverId === activeChatUserId) ||
              (m.senderId === activeChatUserId && m.receiverId === currentUserId)
          );
          // Sort by sentAt ascending
          msgs.sort((a, b) => new Date(a.sentAt) - new Date(b.sentAt));
        }
        setConversations((prev) => ({ ...prev, [activeChatUserId]: msgs }));
        setLoadingMessages(false);
      } catch (err) {
        setErrorMessages("Failed to load messages.");
        setLoadingMessages(false);
      }
    }

    fetchMessages();
  }, [currentUserId, activeChatUserId]);

  // Handle sending a new message
  async function handleSendMessage(e) {
    e.preventDefault();
    if (!newMessage.trim() || !activeChatUserId) return;

    setSending(true);
    try {
      const payload = {
        senderId: currentUserId,
        receiverId: activeChatUserId,
        body: newMessage.trim(),
        sentAt: new Date().toISOString(),
      };
      const res = await axios.post("/api/messages", payload);
      if (res.data && res.data._id) {
        // Append new message locally
        setConversations((prev) => ({
          ...prev,
          [activeChatUserId]: [...(prev[activeChatUserId] ?? []), res.data],
        }));
        setNewMessage("");
      }
    } catch {
      // Ignore error silently for demo, could show a toast
    }
    setSending(false);
  }

  // Render logic:

  // Loading or error states for user or matches
  if (loadingUser) {
    return (
      <main className="container" style={{ paddingTop: 72, paddingBottom: 72 }}>
        <section className="section section-head" style={{ textAlign: "center" }}>
          <h1 className="gradient-text" style={{ fontFamily: "'Dela Gothic One', sans-serif" }}>
            Loading your messages...
          </h1>
        </section>
      </main>
    );
  }
  if (errorUser) {
    return (
      <main className="container" style={{ paddingTop: 72, paddingBottom: 72, textAlign: "center" }}>
        <p style={{ color: "var(--primary)" }}>{errorUser}</p>
      </main>
    );
  }

  return (
    <main className="container" style={{ paddingTop: 72, paddingBottom: 72, minHeight: "80vh" }}>
      {/* Page Hero */}
      <section className="section section-head" style={{ textAlign: "center", maxWidth: 600, margin: "0 auto" }}>
        <h1 className="gradient-text" style={{ fontFamily: "'Dela Gothic One', sans-serif" }}>
          Connect & Share<br /> <small style={{ fontWeight: 400, fontSize: "1.25rem" }}>Meaningful conversations start here.</small>
        </h1>
        <AccentLine style={{ marginTop: 8, marginLeft: "auto", marginRight: "auto" }} />
      </section>

      {/* Chat layout */}
      <section
        className="section"
        style={{
          display: "grid",
          gridTemplateColumns: "280px 1fr",
          height: "calc(100vh - 288px)",
          maxHeight: 608,
          gap: 24,
        }}
      >
        {/* Matches list sidebar */}
        <aside
          className="card"
          style={{
            backgroundColor: "var(--surface)",
            border: "1px solid var(--border)",
            overflowY: "auto",
            borderRadius: 12,
            boxShadow:
              "inset 0 0 36px 14px rgba(255 228 194 / 0.2), 0 8px 12px rgba(227 93 79 / 0.12)",
          }}
          aria-label="Match list"
        >
          <h2 style={{ fontFamily: "'Dela Gothic One', sans-serif", fontWeight: 700, fontSize: "1.5rem", marginBottom: 16, paddingLeft: 16 }}>
            Your Matches
          </h2>
          {loadingMatches && <p style={{ paddingLeft: 16 }}>Loading matches...</p>}
          {errorMatches && (
            <p style={{ paddingLeft: 16, color: "var(--primary)" }}>{errorMatches}</p>
          )}
          {!loadingMatches && !errorMatches && matches.length === 0 && (
            <p style={{ paddingLeft: 16, color: "var(--muted)" }}>
              You have no matches yet. Keep exploring to start making connections!
            </p>
          )}
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {matches.map((match) => {
              const otherId = match.userA === currentUserId ? match.userB : match.userA;
              const user = users[otherId];
              if (!user) return null;
              const isActive = otherId === activeChatUserId;

              return (
                <li key={otherId}>
                  <button
                    type="button"
                    onClick={() => setActiveChatUserId(otherId)}
                    className={`btn btn-ghost${isActive ? " active" : ""}`}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      padding: "8px 16px",
                      borderRadius: 12,
                      backgroundColor: isActive ? "var(--primary)" : "transparent",
                      color: isActive ? "white" : "var(--text)",
                      fontWeight: isActive ? "700" : "500",
                      textAlign: "left",
                      cursor: "pointer",
                      gap: 12,
                      border: "none",
                      boxShadow: isActive
                        ? "inset 0 3px 8px rgba(0,0,0,0.15)"
                        : "none",
                      transition: "background-color 0.18s ease",
                    }}
                    aria-current={isActive ? "true" : undefined}
                  >
                    <img
                      src={user.avatarUrl || "https://picsum.photos/seed/user_avatar/40/40"}
                      alt={`${user.fullName || "User"} avatar`}
                      style={{ borderRadius: "50%", width: 40, height: 40, objectFit: "cover" }}
                      loading="lazy"
                    />
                    <div style={{ flexGrow: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {user.fullName || "Unknown"}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Chat panel */}
        <section
          className="card"
          style={{
            backgroundColor: "var(--surface-2)",
            borderRadius: 12,
            border: "1px solid var(--border)",
            boxShadow:
              "inset 0 0 48px 18px rgba(249 177 75 / 0.2), 0 12px 18px rgba(227 93 79 / 0.12)",
            display: "flex",
            flexDirection: "column",
            padding: 16,
          }}
          aria-label="Chat conversation"
        >
          {!activeChatUserId ? (
            <p style={{ color: "var(--muted)", margin: "auto" }}>
              Select a match to start chatting.
            </p>
          ) : loadingMessages ? (
            <p style={{ margin: "auto" }}>Loading messages...</p>
          ) : errorMessages ? (
            <p style={{ color: "var(--primary)", margin: "auto" }}>{errorMessages}</p>
          ) : (
            <>
              <header
                style={{
                  display: "flex",
                  alignItems: "center",
                  borderBottom: "1px solid var(--border)",
                  paddingBottom: 12,
                  marginBottom: 8,
                }}
              >
                <img
                  src={
                    (users[activeChatUserId]?.avatarUrl) ||
                    "https://picsum.photos/seed/chat_avatar/48/48"
                  }
                  alt={`${users[activeChatUserId]?.fullName || "User"} avatar`}
                  style={{ borderRadius: "50%", width: 48, height: 48, objectFit: "cover", marginRight: 12 }}
                  loading="lazy"
                />
                <h3
                  style={{
                    fontFamily: "'Dela Gothic One', sans-serif",
                    fontWeight: 700,
                    fontSize: "1.5rem",
                    margin: 0,
                    color: "var(--primary)",
                  }}
                >
                  {users[activeChatUserId]?.fullName ?? "Unknown User"}
                </h3>
              </header>

              <div
                style={{
                  flexGrow: 1,
                  overflowY: "auto",
                  paddingRight: 8,
                  marginBottom: 12,
                }}
                aria-live="polite"
                aria-relevant="additions"
                tabIndex={-1}
              >
                {(conversations[activeChatUserId] ?? []).length === 0 ? (
                  <p style={{ fontStyle: "italic", color: "var(--muted)", textAlign: "center", marginTop: 40 }}>
                    No messages yet. Say hello!
                  </p>
                ) : (
                  conversations[activeChatUserId].map((msg) => {
                    const isMine = msg.senderId === currentUserId;
                    return (
                      <div
                        key={msg._id}
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: isMine ? "flex-end" : "flex-start",
                          marginBottom: 12,
                        }}
                      >
                        <div
                          className="card"
                          style={{
                            maxWidth: "75%",
                            padding: "10px 14px",
                            borderRadius: 16,
                            backgroundColor: isMine ? "var(--primary)" : "var(--surface)",
                            color: isMine ? "white" : "var(--text)",
                            boxShadow: isMine
                              ? "inset 0 2px 5px rgba(0,0,0,0.18)"
                              : "0 1px 3px rgba(0,0,0,0.06)",
                            whiteSpace: "pre-wrap",
                            wordBreak: "break-word",
                          }}
                          aria-label={isMine ? "Sent message" : "Received message"}
                        >
                          {msg.body || ""}
                        </div>
                        <time
                          style={{
                            fontSize: "0.75rem",
                            color: "var(--muted)",
                            marginTop: 2,
                            userSelect: "none",
                          }}
                        >
                          {formatTime(msg.sentAt)}
                        </time>
                      </div>
                    );
                  })
                )}
                <div ref={messageEndRef} />
              </div>

              <form
                onSubmit={handleSendMessage}
                style={{
                  display: "flex",
                  gap: 8,
                  borderTop: "1px solid var(--border)",
                  paddingTop: 8,
                }}
                aria-label="Send new message"
              >
                <textarea
                  aria-label="Type your message"
                  rows={2}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  disabled={sending}
                  required
                  maxLength={512}
                  style={{
                    flexGrow: 1,
                    borderRadius: 12,
                    border: "1px solid var(--border)",
                    padding: "10px 14px",
                    fontFamily: "'Inter', sans-serif",
                    fontSize: "1rem",
                    resize: "vertical",
                    boxShadow:
                      "inset 0 2px 8px rgba(226 187 166 / 0.15)",
                    outlineColor: "var(--primary)",
                    color: "var(--text)",
                  }}
                />
                <button
                  type="submit"
                  disabled={sending || newMessage.trim() === ""}
                  className="btn btn-primary"
                  style={{ alignSelf: "flex-end", fontWeight: "700" }}
                >
                  Send
                </button>
              </form>
            </>
          )}
        </section>
      </section>

      {/* Final CTA */}
      <section className="section section-head" style={{ textAlign: "center", marginTop: 64 }}>
        <h2 className="gradient-text" style={{ fontFamily: "'Dela Gothic One', sans-serif" }}>
          Ready to deepen your connections?
        </h2>
        <AccentLine style={{ marginTop: 8, marginLeft: "auto", marginRight: "auto" }} />
        <p style={{ maxWidth: 600, margin: "16px auto 0", color: "var(--muted)", fontWeight: "500" }}>
          Keep the conversation flowing and find that spark that could change your life — start chatting with your matches now!
        </p>
      </section>
    </main>
  );
}