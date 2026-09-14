import { Link } from "react-router-dom";

const FEATURES = [
  { icon: "📄", title: "Resume Builder & Checker", desc: "Build a polished resume and get instant, company-aware feedback.", status: "Phase 2" },
  { icon: "🏢", title: "Placement Tracker", desc: "Follow every company's drive status from application to offer.", status: "Phase 3" },
  { icon: "📚", title: "Study Material", desc: "Company-wise prep material curated by seniors and the T&P cell.", status: "Phase 3" },
  { icon: "🧠", title: "Quizzes & Assessments", desc: "Practice company-specific quizzes and mock assessments.", status: "Phase 4" },
  { icon: "💬", title: "Feedback", desc: "Share and read interview experiences after every drive.", status: "Phase 4" },
  { icon: "🤖", title: "Placement Chatbot", desc: "Ask quick questions about deadlines, eligibility and process.", status: "Phase 5" },
];

export default function Landing() {
  return (
    <div className="container" style={{ paddingTop: 60, paddingBottom: 80 }}>
      <div className="glass-panel strong" style={{ padding: "56px 48px" }}>
        <span className="eyebrow">Phase 1 · Accounts are live</span>
        <h1 style={{ fontSize: 44, marginTop: 16, maxWidth: 620 }}>
          One dashboard for your entire placement season.
        </h1>
        <p style={{ marginTop: 16, maxWidth: 520, fontSize: 16 }}>
          Verify with your college email, and get a single place to build your resume,
          track every company's drive, study smarter and never miss a deadline.
        </p>
        <div className="row gap-12 mt-32">
          <Link to="/register" className="btn btn-primary">
            Create your account
          </Link>
          <Link to="/login" className="btn btn-ghost">
            I already have one
          </Link>
        </div>
      </div>

      <div className="feature-grid">
        {FEATURES.map((f) => (
          <div className="glass-card" key={f.title}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div className="feature-icon">{f.icon}</div>
              <span className="badge badge-soon">{f.status}</span>
            </div>
            <h3 style={{ fontSize: 17, marginTop: 4 }}>{f.title}</h3>
            <p style={{ marginTop: 8, fontSize: 14 }}>{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
