import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import api from "../api/axios";
import DashboardShell from "../components/DashboardShell";
import { ADMIN_SIDEBAR_ITEMS } from "../constants/sidebar";

const INDIGO = "#5b6ef5";
const MINT = "#35d6a6";
const AMBER = "#f5a623";

export default function AdminAnalytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/analytics/placement-stats")
      .then(({ data }) => setStats(data.stats))
      .catch(() => setError("Couldn't load placement analytics."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell items={ADMIN_SIDEBAR_ITEMS}>
      <span className="eyebrow">Admin</span>
      <h2 style={{ marginTop: 10, fontSize: 26 }}>Placement Analytics</h2>
      <p style={{ marginTop: 6, fontSize: 13.5 }}>
        Aggregate, anonymized insights from the real Kaggle "Factors Affecting Campus Placement" dataset (215 historical student records).
      </p>

      {error && <div className="error-text mt-24">{error}</div>}

      {loading ? (
        <div className="center-screen" style={{ minHeight: 200 }}><span className="spinner" /></div>
      ) : !stats ? null : (
        <>
          <div className="feature-grid mt-24">
            <StatCard label="Total records" value={stats.totalRecords} />
            <StatCard label="Placement rate" value={`${stats.placementRate}%`} accent={MINT} />
            <StatCard label="Avg. salary (placed)" value={`₹${stats.salaryStats.avg.toLocaleString("en-IN")}`} />
            <StatCard label="Median salary" value={`₹${stats.salaryStats.median.toLocaleString("en-IN")}`} />
          </div>

          <div className="glass-card mt-24">
            <h3 style={{ fontSize: 16, marginBottom: 16 }}>Placement rate by work experience</h3>
            <RateChart data={stats.byWorkExperience} />
          </div>

          <div className="row gap-24 mt-24" style={{ flexWrap: "wrap", alignItems: "stretch" }}>
            <div className="glass-card" style={{ flex: "1 1 320px" }}>
              <h3 style={{ fontSize: 16, marginBottom: 16 }}>By degree type</h3>
              <RateChart data={stats.byDegreeType} />
            </div>
            <div className="glass-card" style={{ flex: "1 1 320px" }}>
              <h3 style={{ fontSize: 16, marginBottom: 16 }}>By 12th-grade stream</h3>
              <RateChart data={stats.byHscStream} />
            </div>
          </div>

          <div className="row gap-24 mt-24" style={{ flexWrap: "wrap", alignItems: "stretch" }}>
            <div className="glass-card" style={{ flex: "1 1 320px" }}>
              <h3 style={{ fontSize: 16, marginBottom: 16 }}>By MBA specialisation</h3>
              <RateChart data={stats.bySpecialisation} />
            </div>
            <div className="glass-card" style={{ flex: "1 1 320px" }}>
              <h3 style={{ fontSize: 16, marginBottom: 16 }}>By gender</h3>
              <RateChart data={stats.byGender} />
            </div>
          </div>

          <div className="glass-card mt-24">
            <h3 style={{ fontSize: 16, marginBottom: 4 }}>Academic scores: placed vs. not placed</h3>
            <p style={{ fontSize: 13, marginBottom: 16 }}>Average percentage across each academic stage — shows which factors correlate with placement in this dataset.</p>
            <ComparisonChart comparison={stats.academicComparison} />
          </div>

          <p className="mt-24 text-dim" style={{ fontSize: 12 }}>
            Source: {stats.source.name} · {stats.source.records} records · {stats.source.note}
          </p>
        </>
      )}
    </DashboardShell>
  );
}

function StatCard({ label, value, accent }) {
  return (
    <div className="glass-card">
      <p style={{ fontSize: 12.5 }}>{label}</p>
      <p style={{ fontSize: 26, fontFamily: "var(--font-display)", fontWeight: 700, marginTop: 6, color: accent || "var(--ink)" }}>{value}</p>
    </div>
  );
}

function RateChart({ data }) {
  const chartData = data.map((d) => ({ name: d.label, rate: d.rate, total: d.total }));
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={chartData} margin={{ top: 4, right: 8, left: -16, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
        <XAxis dataKey="name" tick={{ fill: "#9aa1b5", fontSize: 12 }} />
        <YAxis tick={{ fill: "#9aa1b5", fontSize: 12 }} unit="%" />
        <Tooltip
          contentStyle={{ background: "#11162a", border: "1px solid rgba(255,255,255,0.14)", borderRadius: 8, fontSize: 13 }}
          formatter={(value, key, props) => [`${value}% (${props.payload.total} students)`, "Placement rate"]}
        />
        <Bar dataKey="rate" fill={INDIGO} radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

function ComparisonChart({ comparison }) {
  const rows = [
    { name: "10th %", placed: comparison.placed.ssc, notPlaced: comparison.notPlaced.ssc },
    { name: "12th %", placed: comparison.placed.hsc, notPlaced: comparison.notPlaced.hsc },
    { name: "Degree %", placed: comparison.placed.degree, notPlaced: comparison.notPlaced.degree },
    { name: "Employability test", placed: comparison.placed.etest, notPlaced: comparison.notPlaced.etest },
    { name: "MBA %", placed: comparison.placed.mba, notPlaced: comparison.notPlaced.mba },
  ];

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={rows} margin={{ top: 4, right: 8, left: -16, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
        <XAxis dataKey="name" tick={{ fill: "#9aa1b5", fontSize: 12 }} />
        <YAxis tick={{ fill: "#9aa1b5", fontSize: 12 }} />
        <Tooltip contentStyle={{ background: "#11162a", border: "1px solid rgba(255,255,255,0.14)", borderRadius: 8, fontSize: 13 }} />
        <Legend wrapperStyle={{ fontSize: 12.5 }} />
        <Bar dataKey="placed" name="Placed" fill={MINT} radius={[6, 6, 0, 0]} />
        <Bar dataKey="notPlaced" name="Not placed" fill={AMBER} radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
