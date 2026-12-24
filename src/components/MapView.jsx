import React from 'react';
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  useMapEvents,
} from 'react-leaflet';
import { KARACHI_COORDS } from '../lib/weather.js';

export const REPORT_TYPES = {
  shortage: { label: 'Water Shortage', color: '#f97316' },
  leakage: { label: 'Pipe Leakage', color: '#2563eb' },
  flooding: { label: 'Flooding', color: '#dc2626' },
  no_supply: { label: 'No Supply', color: '#6b7280' },
};

function MapClickHandler({ onSelectLocation }) {
  useMapEvents({
    click(event) {
      if (onSelectLocation) {
        onSelectLocation({
          lat: Number(event.latlng.lat.toFixed(6)),
          lng: Number(event.latlng.lng.toFixed(6)),
        });
      }
    },
  });
  return null;
}

export default function MapView({
  reports,
  selectedLocation,
  onSelectLocation,
  loading,
  error,
}) {
  return (
    <section className="card map-card" aria-label="Karachi water reports map">
      <div className="card-header">
        <div>
          <h2>Karachi Live Map</h2>
          <p className="card-subtitle">
            Click anywhere on the map to pick coordinates for a new report.
          </p>
        </div>
        <div className="map-legend" aria-label="Report type legend">
          {Object.entries(REPORT_TYPES).map(([key, meta]) => (
            <span key={key} className="legend-item">
              <span
                className="legend-dot"
                style={{ backgroundColor: meta.color }}
                aria-hidden="true"
              />
              {meta.label}
            </span>
          ))}
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      <div className="map-wrapper">
        {loading && (
          <div className="map-loading-badge" role="status">
            Loading map reports...
          </div>
        )}

        <MapContainer
          center={[KARACHI_COORDS.lat, KARACHI_COORDS.lng]}
          zoom={12}
          className="leaflet-map"
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapClickHandler onSelectLocation={onSelectLocation} />

          {reports.map((report) => {
            const meta = REPORT_TYPES[report.type] || REPORT_TYPES.no_supply;
            return (
              <CircleMarker
                key={report.id}
                center={[report.lat, report.lng]}
                radius={9}
                pathOptions={{
                  color: '#ffffff',
                  weight: 2,
                  fillColor: meta.color,
                  fillOpacity: 0.9,
                }}
              >
                <Popup>
                  <div className="map-popup">
                    <strong>{meta.label}</strong>
                    <div>{report.neighborhood}</div>
                    {report.note && <p className="popup-note">{report.note}</p>}
                    <small>
                      {new Date(report.created_at).toLocaleString()}
                    </small>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}

          {selectedLocation &&
            Number.isFinite(selectedLocation.lat) &&
            Number.isFinite(selectedLocation.lng) && (
              <CircleMarker
                center={[selectedLocation.lat, selectedLocation.lng]}
                radius={11}
                pathOptions={{
                  color: '#0f172a',
                  weight: 2,
                  dashArray: '4 4',
                  fillColor: '#14b8a6',
                  fillOpacity: 0.45,
                }}
              >
                <Popup>
                  <strong>Selected Report Location</strong>
                  <div>
                    {selectedLocation.lat.toFixed(5)},{' '}
                    {selectedLocation.lng.toFixed(5)}
                  </div>
                </Popup>
              </CircleMarker>
            )}
        </MapContainer>
      </div>
    </section>
  );
}
