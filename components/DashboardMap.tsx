'use client';

import { useEffect } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Circle, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Permit } from '@/data/permits';

const getMarkerColor = (priority: string) => {
  if (priority === 'high') return '#ef4444';
  if (priority === 'medium') return '#f59e0b';
  return '#10b981';
};

interface DashboardMapProps {
  permits: Permit[];
  radius: number; // in miles
}

function MapController() {
  const map = useMap();
  useEffect(() => {
    map.scrollWheelZoom.enable();
  }, [map]);
  return null;
}

function MapUpdater({ permits }: { permits: Permit[] }) {
  const map = useMap();
  useEffect(() => {
    if (permits.length > 0) {
      const lats = permits.map(p => p.lat);
      const lngs = permits.map(p => p.lng);
      const minLat = Math.min(...lats);
      const maxLat = Math.max(...lats);
      const minLng = Math.min(...lngs);
      const maxLng = Math.max(...lngs);

      map.fitBounds([[minLat, minLng], [maxLat, maxLng]], { padding: [50, 50] });
    }
  }, [permits, map]);
  return null;
}

export default function DashboardMap({ permits, radius }: DashboardMapProps) {
  const center: [number, number] = [31.845, -102.365]; // Approximate center of acreage
  const radiusInMeters = radius * 1609.34;

  return (
    <MapContainer center={[31.8457, -102.3676]} zoom={11} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
      <MapController />
      <MapUpdater permits={permits} />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Radius Circle - only show if radius is reasonable (e.g. < 1000 miles) */}
      {radius < 1000 && (
        <Circle
          center={center}
          radius={radiusInMeters}
          pathOptions={{ color: '#3b82f6', dashArray: '5, 10', fillOpacity: 0.05, weight: 2 }}
        />
      )}

      {permits.map((permit) => (
        <CircleMarker
          key={permit.id}
          center={[permit.lat, permit.lng]}
          pathOptions={{
            color: '#fff',
            fillColor: getMarkerColor(permit.priority),
            fillOpacity: 0.8,
            weight: 2,
            opacity: 1
          }}
          radius={8}
        >
          <Popup>
            <div style={{ color: '#1e293b', minWidth: '200px' }}>
              <strong>{permit.operator}</strong><br />
              {permit.well}<br />
              <span style={{ color: '#64748b', fontSize: '0.85em' }}>
                Distance: {permit.distance} mi<br />
                Status: {permit.status}
              </span>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
