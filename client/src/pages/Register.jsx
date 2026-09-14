import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    branch: "",
    graduationYear: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const data = await register({
        name: form.name,
        email: form.email,
        password: form.password,
        branch: form.branch,
        graduationYear: form.graduationYear || undefined,
      });
      navigate("/verify-otp", { state: { email: data.email } });
    } catch (err) {
      setError(err?.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="center-screen">
      <div className="glass-panel strong" style={{ padding: 40, width: 440 }}>
        <span className="eyebrow">Create account</span>
        <h2 style={{ marginTop: 12, fontSize: 26 }}>Join with your college email</h2>
        <p style={{ marginTop: 8, fontSize: 14 }}>
          We'll send a 6-digit code to verify it's really you.
        </p>

        {error && <div className="error-text mt-24">{error}</div>}

        <form onSubmit={handleSubmit} className="mt-24">
          <div className="field">
            <label htmlFor="name">Full name</label>
            <input
              id="name"
              className="input"
              placeholder="Aditi Sharma"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="email">College email</label>
            <input
              id="email"
              type="email"
              className="input"
              placeholder="yourname@college.edu"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              required
            />
          </div>

          <div className="row gap-12">
            <div className="field" style={{ flex: 1 }}>
              <label htmlFor="branch">Branch (optional)</label>
              <input
                id="branch"
                className="input"
                placeholder="Computer Science"
                value={form.branch}
                onChange={(e) => update("branch", e.target.value)}
              />
            </div>
            <div className="field" style={{ width: 140 }}>
              <label htmlFor="gradYear">Grad year</label>
              <input
                id="gradYear"
                type="number"
                className="input"
                placeholder="2026"
                value={form.graduationYear}
                onChange={(e) => update("graduationYear", e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="input"
              placeholder="At least 8 characters"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
              required
              minLength={8}
            />
          </div>

          <div className="field">
            <label htmlFor="confirmPassword">Confirm password</label>
            <input
              id="confirmPassword"
              type="password"
              className="input"
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChange={(e) => update("confirmPassword", e.target.value)}
              required
            />
          </div>

          <button className="btn btn-primary btn-block mt-8" disabled={loading}>
            {loading ? <span className="spinner" /> : "Send verification code"}
          </button>
        </form>

        <p className="text-center mt-24" style={{ fontSize: 14 }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "var(--accent-indigo-soft)", fontWeight: 600 }}>
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
