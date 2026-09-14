import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function FloatingChatButton() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!user || user.role !== "STUDENT" || location.pathname === "/chatbot") {
    return null;
  }

  return (
    <button
      className="chat-fab"
      onClick={() => navigate("/chatbot")}
      title="Ask the placement assistant"
      aria-label="Open placement assistant chatbot"
    >
      💬
    </button>
  );
}
