import { useEffect, useState } from "react";
import { checkHealth } from "../api/authApi";
import type { ApiStatusType } from "../enums/routes";
import { ApiStatus } from "../enums/routes";
import type { User } from "../interface/auth";

interface DashboardPageProps {
  user: User | null;
  onLogout: () => void;
}

export function DashboardPage({ user, onLogout }: DashboardPageProps) {
  const [apiStatus, setApiStatus] = useState<ApiStatusType>(ApiStatus.Checking);

  useEffect(() => {
    let active = true;

    checkHealth()
      .then((ok) => {
        if (active) {
          setApiStatus(ok ? ApiStatus.Online : ApiStatus.Offline);
        }
      })
      .catch(() => {
        if (active) {
          setApiStatus(ApiStatus.Offline);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const badgeClass =
    apiStatus === ApiStatus.Online
      ? "status-badge badge-online"
      : apiStatus === ApiStatus.Offline
        ? "status-badge badge-offline"
        : "status-badge badge-checking";

  const badgeLabel =
    apiStatus === ApiStatus.Online
      ? "API online"
      : apiStatus === ApiStatus.Offline
        ? "API offline"
        : "API checking...";

  return (
    <div className="dashboard-shell">
      <header className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Dashboard</h1>
          <p className="dashboard-subtitle">
            A quick overview of your account.
          </p>
        </div>
        <div className="dashboard-actions">
          <span className="beta-badge">BETA</span>
          <button type="button" className="logout-btn" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      <section className="dashboard-grid">
        <div className="dashboard-card">
          <h2 className="card-title">System status</h2>
          <p className="card-text">
            {apiStatus === ApiStatus.Offline
              ? "Backend API is currently unreachable."
              : "Everything is running smoothly."}
          </p>
          <div className="badge-row">
            <span className={badgeClass}>{badgeLabel}</span>
            <span className="status-badge badge-auth">Auth OK</span>
          </div>
        </div>

        <div className="dashboard-card">
          <h2 className="card-title">Recent activity</h2>
          <ul className="activity-list">
            <li>User: {user?.username ?? "—"}</li>
            <li>Last login: just now</li>
            <li>Profile updated: —</li>
            <li>Active sessions: 1</li>
          </ul>
        </div>

        <div className="dashboard-card dashboard-card-wide">
          <h2 className="card-title">What&apos;s next?</h2>
          <p className="card-text">
            This area will later show real widgets: charts, statistics and
            latest events from your application.
          </p>
        </div>
      </section>
    </div>
  );
}