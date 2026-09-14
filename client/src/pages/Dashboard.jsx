import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import ReadinessRing from "../components/ReadinessRing";
import DashboardShell from "../components/DashboardShell";
import { STUDENT_SIDEBAR_ITEMS } from "../constants/sidebar";

export default function Dashboard() {
  const { user } = useAuth();
  const readiness = user?.readinessScore ?? 0;
  const hasResume = user?.latestResumeScore != null;
  const hasQuiz = user?.quizAverageScore != null;

  return (
    <DashboardShell items={STUDENT_SIDEBAR_ITEMS}>
      <span className="eyebrow">Overview</span>
      <h2 style={{ marginTop: 10, fontSize: 28 }}>Welcome back, {user?.name?.split(" ")[0]} 👋</h2>
      <p style={{ marginTop: 6 }}>
        {user?.branch ? `${user.branch}` : "Student"}
        {user?.graduationYear ? ` · Class of ${user.graduationYear}` : ""}
      </p>

      <div className="glass-card mt-32" style={{ maxWidth: 440 }}>
        <ReadinessRing score={readiness} />
        <p className="mt-16" style={{ fontSize: 13 }}>
          {hasResume && hasQuiz
            ? "Blended from your latest resume check (60%) and quiz average (40%)."
            : hasResume
            ? "Based on your most recent resume check. Take a quiz to blend in your quiz performance too."
            : hasQuiz
            ? "Based on your quiz average. Run a resume check to blend that in too."
            : "Run a resume check or take a quiz to get your first readiness score."}
        </p>
        {!hasResume && !hasQuiz && (
          <div className="row gap-8 mt-16">
            <Link to="/resume-checker" className="btn btn-primary btn-sm">Check my resume</Link>
            <Link to="/quizzes" className="btn btn-ghost btn-sm">Take a quiz</Link>
          </div>
        )}
      </div>

      <div className="feature-grid mt-32">
        <Link to="/resumes" className="glass-card" style={{ display: "block" }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div className="feature-icon">📄</div>
            <span className="badge badge-live">Live</span>
          </div>
          <h3 style={{ fontSize: 16, marginTop: 8 }}>Resume Builder</h3>
          <p style={{ marginTop: 8, fontSize: 13.5 }}>Build and export an ATS-friendly resume.</p>
        </Link>
        <Link to="/resume-checker" className="glass-card" style={{ display: "block" }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div className="feature-icon">✅</div>
            <span className="badge badge-live">Live</span>
          </div>
          <h3 style={{ fontSize: 16, marginTop: 8 }}>Resume Checker</h3>
          <p style={{ marginTop: 8, fontSize: 13.5 }}>Get an instant, company-aware ATS score.</p>
        </Link>
        <Link to="/placement-tracker" className="glass-card" style={{ display: "block" }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div className="feature-icon">🏢</div>
            <span className="badge badge-live">Live</span>
          </div>
          <h3 style={{ fontSize: 16, marginTop: 8 }}>Placement Tracker</h3>
          <p style={{ marginTop: 8, fontSize: 13.5 }}>Browse drives and track your application status.</p>
        </Link>
        <Link to="/study-material" className="glass-card" style={{ display: "block" }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div className="feature-icon">📚</div>
            <span className="badge badge-live">Live</span>
          </div>
          <h3 style={{ fontSize: 16, marginTop: 8 }}>Study Material</h3>
          <p style={{ marginTop: 8, fontSize: 13.5 }}>Company-wise prep resources, curated for you.</p>
        </Link>
        <Link to="/quizzes" className="glass-card" style={{ display: "block" }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div className="feature-icon">🧠</div>
            <span className="badge badge-live">Live</span>
          </div>
          <h3 style={{ fontSize: 16, marginTop: 8 }}>Quizzes</h3>
          <p style={{ marginTop: 8, fontSize: 13.5 }}>Practice company-wise MCQs, graded instantly.</p>
        </Link>
        <Link to="/feedback" className="glass-card" style={{ display: "block" }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div className="feature-icon">💬</div>
            <span className="badge badge-live">Live</span>
          </div>
          <h3 style={{ fontSize: 16, marginTop: 8 }}>Feedback</h3>
          <p style={{ marginTop: 8, fontSize: 13.5 }}>Read and share real interview experiences.</p>
        </Link>
        <Link to="/chatbot" className="glass-card" style={{ display: "block" }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div className="feature-icon">🤖</div>
            <span className="badge badge-live">Live</span>
          </div>
          <h3 style={{ fontSize: 16, marginTop: 8 }}>Chatbot</h3>
          <p style={{ marginTop: 8, fontSize: 13.5 }}>Ask about drives, deadlines, and your readiness score.</p>
        </Link>
      </div>
    </DashboardShell>
  );
}
