import { useEffect, useRef, useState } from "react";
import api from "../api/axios";
import DashboardShell from "../components/DashboardShell";
import { STUDENT_SIDEBAR_ITEMS } from "../constants/sidebar";

const GREETING = {
  role: "bot",
  text: "Hey! I'm your placement assistant — ask me about drives, eligibility, deadlines, study material, quizzes, or your readiness score.",
};

export default function Chatbot() {
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const scrollRef = useRef(null);

  useEffect(() => {
    api.get("/chatbot/suggestions").then(({ data }) => setSuggestions(data.suggestions)).catch(() => {});
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  async function sendMessage(text) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setSending(true);

    try {
      const { data } = await api.post("/chatbot/message", { message: trimmed });
      setMessages((prev) => [...prev, { role: "bot", text: data.reply, quickReplies: data.quickReplies }]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: "bot", text: "Something went wrong — please try again." }]);
    } finally {
      setSending(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendMessage(input);
  }

  return (
    <DashboardShell items={STUDENT_SIDEBAR_ITEMS}>
      <span className="eyebrow">Chatbot</span>
      <h2 style={{ marginTop: 10, fontSize: 26 }}>Placement Assistant</h2>
      <p style={{ marginTop: 6, fontSize: 13.5 }}>
        Rule-based and free to use — answers are pulled live from drives, study material, quizzes, and your own
        profile, no external AI calls involved.
      </p>

      <div className="glass-panel strong mt-24" style={{ maxWidth: 720, margin: "24px auto 0", overflow: "hidden" }}>
        <div className="chat-window" ref={scrollRef}>
          {messages.map((m, i) => (
            <div key={i} className="stack" style={{ alignItems: m.role === "user" ? "flex-end" : "flex-start" }}>
              <div className={`chat-bubble ${m.role}`}>{m.text}</div>
              {m.quickReplies && m.quickReplies.length > 0 && (
                <div className="chat-quick-replies">
                  {m.quickReplies.map((q) => (
                    <button key={q} className="chat-quick-reply" onClick={() => sendMessage(q)}>
                      {q}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {sending && (
            <div className="chat-typing">
              <span /><span /><span />
            </div>
          )}
          {messages.length === 1 && suggestions.length > 0 && (
            <div className="chat-quick-replies">
              {suggestions.map((s) => (
                <button key={s} className="chat-quick-reply" onClick={() => sendMessage(s)}>
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        <form className="chat-input-row" onSubmit={handleSubmit}>
          <input
            className="input"
            style={{ flex: 1 }}
            placeholder="Ask about drives, eligibility, deadlines, study material…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button className="btn btn-primary" disabled={!input.trim() || sending}>
            Send
          </button>
        </form>
      </div>
    </DashboardShell>
  );
}
