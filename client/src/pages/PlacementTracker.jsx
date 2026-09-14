import { useEffect, useState } from "react";
import api from "../api/axios";
import DashboardShell from "../components/DashboardShell";
import { STUDENT_SIDEBAR_ITEMS } from "../constants/sidebar";

const STATUS_OPTIONS = ["INTERESTED", "APPLIED", "SHORTLISTED", "INTERVIEW", "OFFERED", "REJECTED", "WITHDRAWN"];

const STATUS_BADGE = {
  UPCOMING: "badge-soon",
  ONGOING: "badge-live",
  CLOSED: "badge-soon",
};

function formatDate(d) {
  if (!d) return "TBA";
  return new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export default function PlacementTracker() {
  const [view, setView] = useState("browse"); // 'browse' | 'mine'
  const [statusFilter, setStatusFilter] = useState("");
  const [drives, setDrives] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(null);

  async function loadDrives() {
    setLoading(true);
    try {
      const { data } = await api.get("/placement-drives", { params: statusFilter ? { status: statusFilter } : {} });
      setDrives(data.drives);
    } catch (err) {
      setError("Couldn't load placement drives.");
    } finally {
      setLoading(false);
    }
  }

  async function loadMine() {
    setLoading(true);
    try {
      const { data } = await api.get("/placement-drives/mine");
      setMyApplications(data.applications);
    } catch (err) {
      setError("Couldn't load your tracked applications.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setError("");
    if (view === "browse") loadDrives();
    else loadMine();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, statusFilter]);

  async function handleTrack(driveId, status, notes) {
    setSavingId(driveId);
    try {
      await api.post(`/placement-drives/${driveId}/track`, { status, notes });
      await loadDrives();
    } catch (err) {
      setError("Couldn't save your tracking status.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <DashboardShell items={STUDENT_SIDEBAR_ITEMS}>
      <span className="eyebrow">Placement Tracker</span>
      <h2 style={{ marginTop: 10, fontSize: 26 }}>Follow every company's drive</h2>

      <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginTop: 20 }}>
        <div className="tab-row">
          <button className={`tab-btn ${view === "browse" ? "active" : ""}`} onClick={() => setView("browse")}>
            Browse drives
          </button>
          <button className={`tab-btn ${view === "mine" ? "active" : ""}`} onClick={() => setView("mine")}>
            My tracker
          </button>
        </div>

        {view === "browse" && (
          <select className="input" style={{ width: 200 }} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="ONGOING">Ongoing</option>
            <option value="CLOSED">Closed</option>
          </select>
        )}
      </div>

      {error && <div className="error-text mt-24">{error}</div>}

      {loading ? (
        <div className="center-screen" style={{ minHeight: 200 }}>
          <span className="spinner" />
        </div>
      ) : view === "browse" ? (
        drives.length === 0 ? (
          <div className="glass-card mt-24 text-center">
            <p>No drives match this filter yet.</p>
          </div>
        ) : (
          <div className="stack gap-16 mt-24">
            {drives.map((d) => (
              <DriveCard key={d.id} drive={d} onTrack={handleTrack} saving={savingId === d.id} />
            ))}
          </div>
        )
      ) : myApplications.length === 0 ? (
        <div className="glass-card mt-24 text-center">
          <p>You haven't tracked any drives yet. Switch to "Browse drives" to get started.</p>
        </div>
      ) : (
        <div className="stack gap-16 mt-24">
          {myApplications.map((a) => (
            <div className="glass-card" key={a.id}>
              <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap" }}>
                <div>
                  <span style={{ fontSize: 22, marginRight: 8 }}>{a.drive.company.logoEmoji}</span>
                  <strong>{a.drive.company.name}</strong> — {a.drive.role}
                </div>
                <span className="badge badge-live">{a.status}</span>
              </div>
              {a.notes && <p className="mt-8" style={{ fontSize: 13.5 }}>{a.notes}</p>}
              <p className="mt-8" style={{ fontSize: 12 }}>Updated {new Date(a.updatedAt).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}

function DriveCard({ drive, onTrack, saving }) {
  const [status, setStatus] = useState(drive.myApplication?.status || "INTERESTED");
  const [notes, setNotes] = useState(drive.myApplication?.notes || "");
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="glass-card">
      <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <div className="row gap-12">
          <span style={{ fontSize: 26 }}>{drive.company.logoEmoji}</span>
          <div>
            <h3 style={{ fontSize: 16 }}>{drive.company.name}</h3>
            <p style={{ fontSize: 13.5 }}>{drive.role}</p>
          </div>
        </div>
        <span className={`badge ${STATUS_BADGE[drive.status]}`}>{drive.status}</span>
      </div>

      <div className="row gap-16 mt-16" style={{ flexWrap: "wrap", fontSize: 13 }}>
        {drive.ctcLpa && <span className="text-mono">₹{drive.ctcLpa} LPA</span>}
        {drive.minCgpa && <span className="text-dim">Min CGPA: {drive.minCgpa}</span>}
        <span className="text-dim">Drive: {formatDate(drive.driveDate)}</span>
        <span className="text-dim">Apply by: {formatDate(drive.applicationDeadline)}</span>
      </div>

      {drive.eligibleBranches?.length > 0 && (
        <div className="row gap-8 mt-8" style={{ flexWrap: "wrap" }}>
          {drive.eligibleBranches.map((b) => (
            <span key={b} className="badge badge-soon">{b}</span>
          ))}
        </div>
      )}

      <button className="btn btn-ghost btn-sm mt-16" onClick={() => setExpanded((e) => !e)}>
        {expanded ? "Hide tracker" : "Track my status"}
      </button>

      {expanded && (
        <div className="mt-16" style={{ padding: 16, borderRadius: 12, background: "rgba(255,255,255,0.03)", border: "1px solid var(--glass-border)" }}>
          {drive.description && <p style={{ fontSize: 13.5, marginBottom: 12 }}>{drive.description}</p>}
          <div className="field">
            <label>My status</label>
            <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Notes (optional)</label>
            <textarea className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. Round 1 done, waiting for results" />
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => onTrack(drive.id, status, notes)} disabled={saving}>
            {saving ? <span className="spinner" /> : "Save status"}
          </button>
        </div>
      )}
    </div>
  );
}
