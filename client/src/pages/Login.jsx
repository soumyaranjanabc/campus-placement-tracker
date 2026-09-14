import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await login({ email, password });
      navigate(data.user.role === "ADMIN" ? "/admin" : "/dashboard", { replace: true });
    } catch (err) {
      if (err?.response?.data?.requiresVerification) {
        navigate("/verify-otp", { state: { email: err.response.data.email } });
        return;
      }
      setError(err?.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="center-screen">
      <div className="glass-panel strong" style={{ padding: 40, width: 420 }}>
        <span className="eyebrow">Welcome back</span>
        <h2 style={{ marginTop: 12, fontSize: 26 }}>Log in to your account</h2>

        {error && <div className="error-text mt-24">{error}</div>}

        <form onSubmit={handleSubmit} className="mt-24">
          <div className="field">
            <label htmlFor="email">College email</label>
            <input
              id="email"
              type="email"
              className="input"
              placeholder="yourname@college.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="input"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button className="btn btn-primary btn-block mt-8" disabled={loading}>
            {loading ? <span className="spinner" /> : "Log in"}
          </button>
        </form>

        <div className="glass-card mt-24" style={{ padding: 16 }}>
          <p style={{ fontSize: 12.5 }}>
            <strong style={{ color: "var(--ink)" }}>Demo accounts</strong> (run{" "}
            <code className="text-mono">npm run seed</code> first):
            <br />
            Admin — admin.demo@college.edu / Demo@1234
            <br />
            Student — student.demo@college.edu / Demo@1234
          </p>
        </div>

        <p className="text-center mt-24" style={{ fontSize: 14 }}>
          Don't have an account?{" "}
          <Link to="/register" style={{ color: "var(--accent-indigo-soft)", fontWeight: 600 }}>
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
