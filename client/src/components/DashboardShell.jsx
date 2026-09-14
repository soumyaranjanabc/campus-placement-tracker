import { Link, useLocation } from "react-router-dom";

export default function DashboardShell({ items, children }) {
  const location = useLocation();

  return (
    <div className="dashboard-shell mt-24">
      <aside className="sidebar glass-panel">
        {items.map((item) => {
          const isActive =
            item.path &&
            (location.pathname === item.path || location.pathname.startsWith(item.path + "/"));

          const inner = (
            <>
              <span>{item.label}</span>
              {item.badge && <span className="badge badge-soon">{item.badge}</span>}
              {!item.badge && item.live && <span className="badge badge-live">Live</span>}
            </>
          );

          if (item.path) {
            return (
              <Link key={item.label} to={item.path} className={`sidebar-item ${isActive ? "active" : ""}`}>
                {inner}
              </Link>
            );
          }

          return (
            <div key={item.label} className="sidebar-item" style={{ opacity: 0.55 }}>
              {inner}
            </div>
          );
        })}
      </aside>

      <main className="main-panel glass-panel">{children}</main>
    </div>
  );
}
