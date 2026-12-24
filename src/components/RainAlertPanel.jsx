import React, { useEffect, useState } from 'react';
import { fetchKarachiRainAlert } from '../lib/weather.js';

export default function RainAlertPanel() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadWeather = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchKarachiRainAlert();
      setWeather(result);
    } catch (err) {
      setError(err.message || 'Unable to fetch rain forecast.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWeather();
  }, []);

  return (
    <section
      className={`card rain-card ${weather ? `rain-${weather.level}` : ''}`}
      aria-label="Karachi rain and flood risk alert"
    >
      <div className="rain-content">
        <div className="rain-header-row">
          <div>
            <span className="rain-kicker">Karachi 24-Hour Rain &amp; Flood Risk</span>
            {loading ? (
              <h2 className="rain-status" role="status">
                Checking Open-Meteo forecast...
              </h2>
            ) : error ? (
              <h2 className="rain-status">Forecast unavailable</h2>
            ) : (
              <h2 className="rain-status">{weather.status}</h2>
            )}
          </div>

          <button
            type="button"
            className="btn-secondary"
            onClick={loadWeather}
            disabled={loading}
          >
            {loading ? 'Checking...' : 'Refresh Forecast'}
          </button>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {!loading && !error && weather && (
          <p className="rain-meta">
            Peak hourly precipitation next 24h:{' '}
            <strong>{weather.maxPrecipitation.toFixed(1)} mm/h</strong> · Source:
            Open-Meteo (24.8607° N, 67.0011° E)
          </p>
        )}
      </div>
    </section>
  );
}
