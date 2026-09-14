import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import DashboardShell from "../components/DashboardShell";
import { ADMIN_SIDEBAR_ITEMS } from "../constants/sidebar";

export default function AdminDashboard() {
  const { user } = useAuth();

  return (
    <DashboardShell items={ADMIN_SIDEBAR_ITEMS}>
      <span className="eyebrow">Admin console</span>
      <h2 style={{ marginTop: 10, fontSize: 28 }}>Hello, {user?.name} 🛠️</h2>
      <p style={{ marginTop: 6 }}>
        You're logged in as the Training & Placement admin. Manage companies, drives, study
        material, and view placement analytics below.
      </p>

      <div className="feature-grid mt-32">
        <Link to="/admin/companies" className="glass-card" style={{ display: "block" }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div className="feature-icon">🏢</div>
            <span className="badge badge-live">Live</span>
          </div>
          <h3 style={{ fontSize: 16, marginTop: 8 }}>Manage Companies</h3>
          <p style={{ marginTop: 8, fontSize: 13.5 }}>Add companies and their resume-checker keywords.</p>
        </Link>
        <Link to="/admin/drives" className="glass-card" style={{ display: "block" }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div className="feature-icon">📅</div>
            <span className="badge badge-live">Live</span>
          </div>
          <h3 style={{ fontSize: 16, marginTop: 8 }}>Manage Drives</h3>
          <p style={{ marginTop: 8, fontSize: 13.5 }}>Create and update placement drives students track.</p>
        </Link>
        <Link to="/admin/study-material" className="glass-card" style={{ display: "block" }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div className="feature-icon">📚</div>
            <span className="badge badge-live">Live</span>
          </div>
          <h3 style={{ fontSize: 16, marginTop: 8 }}>Manage Study Material</h3>
          <p style={{ marginTop: 8, fontSize: 13.5 }}>Add prep resources, company-wise or general.</p>
        </Link>
        <Link to="/admin/quizzes" className="glass-card" style={{ display: "block" }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div className="feature-icon">🧠</div>
            <span className="badge badge-live">Live</span>
          </div>
          <h3 style={{ fontSize: 16, marginTop: 8 }}>Manage Quizzes</h3>
          <p style={{ marginTop: 8, fontSize: 13.5 }}>Create company-wise MCQ quizzes for students.</p>
        </Link>
        <Link to="/admin/analytics" className="glass-card" style={{ display: "block" }}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div className="feature-icon">📊</div>
            <span className="badge badge-live">Live</span>
          </div>
          <h3 style={{ fontSize: 16, marginTop: 8 }}>Placement Analytics</h3>
          <p style={{ marginTop: 8, fontSize: 13.5 }}>Real insights from the Kaggle placement dataset.</p>
        </Link>
      </div>
    </DashboardShell>
  );
}
