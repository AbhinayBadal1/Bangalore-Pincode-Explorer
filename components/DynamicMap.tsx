"use client";

import React, { useEffect, useCallback, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

const icon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const activeIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [30, 50],
  iconAnchor: [15, 50],
  popupAnchor: [1, -40],
  shadowSize: [41, 41]
});

// Beautiful brutalist dot icon matching the dark/high-contrast design system
const dotIcon = L.divIcon({
  className: 'custom-map-dot',
  html: `<div style="
    width: 14px;
    height: 14px;
    background-color: #1b1b1b;
    border: 3px solid #ffffff;
    border-radius: 50%;
    box-shadow: 0 0 0 2px #1b1b1b, 0 3px 6px rgba(0,0,0,0.3);
    cursor: pointer;
  "></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
  popupAnchor: [1, -10]
});

// Strict Bangalore bounding box
const BANGALORE_BOUNDS = L.latLngBounds(
  [12.70, 77.35],
  [13.25, 77.85]
);

export interface PincodeData {
  pincode: string;
  area: string;
  district: string;
  lat: number;
  lng: number;
  taluk: string;
  division: string;
}

interface DynamicMapProps {
  locations: PincodeData[];
  onAreaDoubleClick?: (area: PincodeData) => void;
}

function MapController({ locations }: { locations: PincodeData[] }) {
  const map = useMap();

  useEffect(() => {
    map.setMaxBounds(BANGALORE_BOUNDS);
    map.setMinZoom(10);
    map.setMaxZoom(18);
  }, [map]);

  useEffect(() => {
    if (locations.length === 0) {
      map.flyTo([12.9716, 77.5946], 12, { duration: 1.0 });
      return;
    }
    if (locations.length === 1) {
      map.flyTo([locations[0].lat, locations[0].lng], 15, { duration: 1.2 });
    } else {
      const bounds = L.latLngBounds(locations.map(loc => [loc.lat, loc.lng]));
      map.flyToBounds(bounds, { padding: [60, 60], duration: 1.2, maxZoom: 14 });
    }
  }, [locations, map]);

  return null;
}

function ZoomListener({ onZoomChange }: { onZoomChange: (zoom: number) => void }) {
  const map = useMapEvents({
    zoomend() {
      onZoomChange(map.getZoom());
    }
  });

  useEffect(() => {
    onZoomChange(map.getZoom());
  }, [map, onZoomChange]);

  return null;
}

export default function DynamicMap({ locations, onAreaDoubleClick }: DynamicMapProps) {
  const defaultCenter: [number, number] = [12.9716, 77.5946];
  const [zoomLevel, setZoomLevel] = useState(12);

  const handleMarkerDblClick = useCallback((loc: PincodeData) => {
    if (onAreaDoubleClick) {
      onAreaDoubleClick(loc);
    }
  }, [onAreaDoubleClick]);

  // Determine which icon to use based on current zoom level and context
  const getMarkerIcon = (isSingleResult: boolean) => {
    if (isSingleResult) return activeIcon;
    return zoomLevel >= 13 ? icon : dotIcon;
  };

  return (
    <MapContainer
      center={defaultCenter}
      zoom={12}
      style={{ height: '100%', width: '100%', zIndex: 0 }}
      zoomControl={false}
      maxBounds={BANGALORE_BOUNDS}
      maxBoundsViscosity={1.0}
      minZoom={10}
      doubleClickZoom={false}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        className="map-tiles"
      />

      <ZoomListener onZoomChange={setZoomLevel} />

      {locations.map((loc, idx) => (
        <Marker
          key={`${loc.pincode}-${idx}`}
          position={[loc.lat, loc.lng]}
          icon={getMarkerIcon(locations.length === 1)}
          eventHandlers={{
            dblclick: (e) => {
              L.DomEvent.stopPropagation(e);
              handleMarkerDblClick(loc);
            }
          }}
        >
          <Popup>
            <div style={{ fontFamily: 'Geist, sans-serif', minWidth: '160px' }}>
              <div style={{ fontWeight: 700, fontSize: '15px', marginBottom: '6px', borderBottom: '1px solid #e2e2e2', paddingBottom: '6px' }}>
                {loc.area}
              </div>
              <div style={{ marginBottom: '4px' }}>
                <span style={{ fontFamily: 'monospace', background: '#1b1b1b', color: '#fff', padding: '1px 6px', fontWeight: 700 }}>{loc.pincode}</span>
              </div>
              <div style={{ fontSize: '11px', color: '#7e7576', marginTop: '4px' }}>District: {loc.district}</div>
              <div style={{ fontSize: '11px', color: '#7e7576' }}>Taluk: {loc.taluk}</div>
              <div style={{ fontSize: '10px', color: '#aaa', marginTop: '6px', fontFamily: 'monospace' }}>{loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}</div>
              {onAreaDoubleClick && (
                <div style={{ fontSize: '10px', color: '#bbb', marginTop: '4px', borderTop: '1px solid #eee', paddingTop: '4px' }}>
                  Double-click for full details
                </div>
              )}
            </div>
          </Popup>
        </Marker>
      ))}

      <MapController locations={locations} />
    </MapContainer>
  );
}
