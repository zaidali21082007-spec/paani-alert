import React from 'react';
import { REPORT_TYPES } from './MapView.jsx';

function formatTimeAgo(dateString) {
  const timestamp = new Date(dateString).getTime();
  if (Number.isNaN(timestamp)) return 'Just now';

  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) return 'Just now';

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes} min${diffMinutes === 1 ? '' : 's'} ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays} day${diffDays === 1 ? '' : 's'} ago`;
}

export default function ReportList({ reports, loading, error, onRefresh }) {
  const latestReports = reports.slice(0, 20);

  return (
    <section className="card list-card" aria-label="Latest water reports">
      <div className="card-header">
        <div>
          <h2>Recent Reports</h2>
          <p className="card-subtitle">Latest 20 community reports (newest first)</p>
        </div>
        {onRefresh && (
          <button
            type="button"
            className="btn-secondary"
            onClick={onRefresh}
            disabled={loading}
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        )}
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading && latestReports.length === 0 ? (
        <div className="state-box" role="status">
          Loading recent reports...
        </div>
      ) : latestReports.length === 0 ? (
        <div className="state-box">
          No reports yet. Be the first to report a water issue in Karachi!
        </div>
      ) : (
        <ul className="report-list">
          {latestReports.map((report) => {
            const meta = REPORT_TYPES[report.type] || REPORT_TYPES.no_supply;
            return (
              <li key={report.id} className="report-item">
                <div className="report-item-top">
                  <span
                    className="type-badge"
                    style={{ backgroundColor: meta.color }}
                  >
                    {meta.label}
                  </span>
                  <span className="time-ago">
                    {formatTimeAgo(report.created_at)}
                  </span>
                </div>
                <div className="report-neighborhood">{report.neighborhood}</div>
                {report.note && <p className="report-note">{report.note}</p>}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
