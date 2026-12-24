import React, { useCallback, useEffect, useState } from 'react';
import MapView from './components/MapView.jsx';
import ReportForm from './components/ReportForm.jsx';
import ReportList from './components/ReportList.jsx';
import RainAlertPanel from './components/RainAlertPanel.jsx';
import { fetchWaterReports } from './lib/supabase.js';

export default function App() {
  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(true);
  const [reportsError, setReportsError] = useState('');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [theme, setTheme] = useState(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.getAttribute('data-theme') || 'light';
    }
    return 'light';
  });

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    try {
      localStorage.setItem('paani-alert-theme', nextTheme);
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
  };

  const loadReports = useCallback(async () => {
    setLoadingReports(true);
    setReportsError('');
    try {
      const data = await fetchWaterReports();
      setReports(data);
    } catch (err) {
      setReportsError(err.message || 'Failed to load water reports.');
    } finally {
      setLoadingReports(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleReportCreated = (newReport) => {
    setReports((prev) => [newReport, ...prev].slice(0, 20));
    setSelectedLocation(null);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <div>
            <h1>Paani Alert</h1>
            <p className="tagline">
              Karachi community water &amp; flood-risk reporting · Saylani Mass IT
              Hackathon
            </p>
          </div>
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
          >
            <span aria-hidden="true">{theme === 'dark' ? '☀️' : '🌙'}</span>
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </header>

      <main className="main-container">
        <RainAlertPanel />

        <div className="dashboard-grid">
          <div className="map-column">
            <MapView
              reports={reports}
              selectedLocation={selectedLocation}
              onSelectLocation={setSelectedLocation}
              loading={loadingReports}
              error={reportsError}
            />
          </div>

          <div className="form-column">
            <ReportForm
              selectedLocation={selectedLocation}
              onSelectLocation={setSelectedLocation}
              onReportCreated={handleReportCreated}
            />
          </div>
        </div>

        <ReportList
          reports={reports}
          loading={loadingReports}
          error={reportsError}
          onRefresh={loadReports}
        />
      </main>
    </div>
  );
}
