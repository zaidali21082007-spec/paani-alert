import React, { useEffect, useState } from 'react';
import { createWaterReport } from '../lib/supabase.js';
import { REPORT_TYPES } from './MapView.jsx';

export default function ReportForm({
  selectedLocation,
  onSelectLocation,
  onReportCreated,
}) {
  const [type, setType] = useState('shortage');
  const [neighborhood, setNeighborhood] = useState('');
  const [note, setNote] = useState('');
  const [geoStatus, setGeoStatus] = useState('idle'); // idle | locating | granted | denied
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('denied');
      return;
    }

    setGeoStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGeoStatus('granted');
        onSelectLocation({
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        });
      },
      () => {
        setGeoStatus('denied');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  useEffect(() => {
    requestLocation();
    // Only run on initial mount to auto-fill if user allows geolocation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCoordChange = (field, value) => {
    const parsed = value === '' ? '' : Number(value);
    onSelectLocation({
      lat: field === 'lat' ? parsed : selectedLocation?.lat ?? '',
      lng: field === 'lng' ? parsed : selectedLocation?.lng ?? '',
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!neighborhood.trim()) {
      setError('Please enter a neighborhood name.');
      return;
    }

    const lat = Number(selectedLocation?.lat);
    const lng = Number(selectedLocation?.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      setError(
        'Please allow location access or click on the map to set latitude and longitude.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const created = await createWaterReport({
        type,
        neighborhood,
        lat,
        lng,
        note,
      });
      setNeighborhood('');
      setNote('');
      setSuccess('Report submitted! Thank you for updating the community.');
      if (onReportCreated) {
        onReportCreated(created);
      }
    } catch (err) {
      setError(err.message || 'Could not submit report. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card form-card" aria-label="Submit a water report">
      <div className="card-header">
        <div>
          <h2>Report an Issue</h2>
          <p className="card-subtitle">
            Share water shortages, leakages, flooding, or no-supply areas.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="report-form" noValidate>
        <div className="form-group">
          <label htmlFor="report-type">Report Type</label>
          <select
            id="report-type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            disabled={submitting}
          >
            {Object.entries(REPORT_TYPES).map(([value, meta]) => (
              <option key={value} value={value}>
                {meta.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="neighborhood">Neighborhood</label>
          <input
            id="neighborhood"
            type="text"
            placeholder="e.g. Gulshan-e-Iqbal Block 13D, Saddar, Clifton"
            value={neighborhood}
            onChange={(e) => setNeighborhood(e.target.value)}
            disabled={submitting}
            required
          />
        </div>

        <div className="coords-header">
          <span className="coords-label">Location Coordinates</span>
          <button
            type="button"
            className="btn-secondary"
            onClick={requestLocation}
            disabled={submitting || geoStatus === 'locating'}
          >
            {geoStatus === 'locating' ? 'Locating...' : 'Use My Location'}
          </button>
        </div>

        {geoStatus === 'denied' && (
          <p className="helper-text">
            Location access unavailable. Click anywhere on the map to fill
            coordinates.
          </p>
        )}

        <div className="coords-grid">
          <div className="form-group">
            <label htmlFor="latitude">Latitude</label>
            <input
              id="latitude"
              type="number"
              step="any"
              placeholder="24.8607"
              value={selectedLocation?.lat ?? ''}
              onChange={(e) => handleCoordChange('lat', e.target.value)}
              disabled={submitting}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="longitude">Longitude</label>
            <input
              id="longitude"
              type="number"
              step="any"
              placeholder="67.0011"
              value={selectedLocation?.lng ?? ''}
              onChange={(e) => handleCoordChange('lng', e.target.value)}
              disabled={submitting}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="note">Note (optional)</label>
          <textarea
            id="note"
            rows={3}
            placeholder="Any helpful details (e.g. main line burst near market, knee-deep water)..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            disabled={submitting}
          />
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success" role="status">
            {success}
          </div>
        )}

        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? 'Submitting Report...' : 'Submit Report'}
        </button>
      </form>
    </section>
  );
}
