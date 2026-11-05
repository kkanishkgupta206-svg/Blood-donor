import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

interface MapMarker {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  subtitle?: string;
  badge?: string;
  type?: 'user' | 'hospital' | 'camp' | 'donor';
}

interface InteractiveMapProps {
  center: [number, number];
  zoom?: number;
  markers?: MapMarker[];
  draggableMarker?: {
    latitude: number;
    longitude: number;
    onDragEnd: (lat: number, lng: number) => void;
  };
  className?: string;
  height?: string;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  center,
  zoom = 13,
  markers = [],
  draggableMarker,
  className = '',
  height = '360px',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const draggableLayerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize map if not already created
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        zoomControl: true,
        attributionControl: false,
      }).setView(center, zoom);

      // OpenStreetMap standard tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
      }).addTo(map);

      // Layer group for dynamic markers
      const markerGroup = L.layerGroup().addTo(map);
      markersLayerRef.current = markerGroup;

      mapInstanceRef.current = map;
    } else {
      mapInstanceRef.current.setView(center, zoom);
    }

    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear previous markers
    if (markersLayerRef.current) {
      markersLayerRef.current.clearLayers();
    }

    // Custom icons
    const createHtmlIcon = (color: string, iconText: string, isBig = false) => {
      const size = isBig ? 38 : 30;
      return L.divIcon({
        className: 'custom-leaflet-marker',
        html: `
          <div style="
            width: ${size}px;
            height: ${size}px;
            background: ${color};
            color: white;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 800;
            font-size: ${isBig ? 13 : 11}px;
            box-shadow: 0 4px 10px rgba(0,0,0,0.3);
            border: 2px solid white;
            transform: translate(-50%, -50%);
          ">
            ${iconText}
          </div>
        `,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
      });
    };

    // Add list markers
    markers.forEach((m) => {
      let color = '#B3202F'; // deep crimson
      let symbol = '🏥';

      if (m.type === 'hospital') {
        color = '#B3202F';
        symbol = '🏥';
      } else if (m.type === 'camp') {
        color = '#0284C7'; // sky blue
        symbol = '⛺';
      } else if (m.type === 'donor') {
        color = '#059669'; // emerald
        symbol = m.badge || '🩸';
      } else if (m.type === 'user') {
        color = '#4F46E5';
        symbol = '📍';
      }

      const icon = createHtmlIcon(color, symbol);
      const marker = L.marker([m.latitude, m.longitude], { icon });

      const popupContent = `
        <div style="font-family: inherit; font-size: 12px; min-width: 160px;">
          <strong style="color: #1c1917; font-size: 13px; display: block; margin-bottom: 2px;">${m.title}</strong>
          ${m.subtitle ? `<span style="color: #57534e;">${m.subtitle}</span>` : ''}
          ${m.badge ? `<div style="margin-top: 4px; display: inline-block; padding: 2px 6px; background: #fee2e2; color: #991b1b; border-radius: 4px; font-weight: 700; font-size: 10px;">${m.badge}</div>` : ''}
        </div>
      `;
      marker.bindPopup(popupContent);
      markersLayerRef.current?.addLayer(marker);
    });

    // Handle Draggable marker
    if (draggableMarker) {
      if (draggableLayerRef.current) {
        map.removeLayer(draggableLayerRef.current);
      }

      const pinIcon = L.divIcon({
        className: 'custom-draggable-pin',
        html: `
          <div style="
            width: 36px;
            height: 36px;
            background: #B3202F;
            border: 3px solid white;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg) translate(-10px, -10px);
            box-shadow: 0 4px 12px rgba(179,32,47,0.5);
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <span style="transform: rotate(45deg); color: white; font-size: 16px; font-weight: bold;">📍</span>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 36],
      });

      const dragMarker = L.marker([draggableMarker.latitude, draggableMarker.longitude], {
        draggable: true,
        icon: pinIcon,
      }).addTo(map);

      dragMarker.bindTooltip('Drag pin to adjust location', { permanent: true, direction: 'top', offset: [0, -36] });

      dragMarker.on('dragend', () => {
        const latLng = dragMarker.getLatLng();
        draggableMarker.onDragEnd(latLng.lat, latLng.lng);
      });

      draggableLayerRef.current = dragMarker;
    } else if (draggableLayerRef.current) {
      map.removeLayer(draggableLayerRef.current);
      draggableLayerRef.current = null;
    }

    // Invalidate map size to handle layout changes
    setTimeout(() => {
      map.invalidateSize();
    }, 200);

  }, [center, zoom, markers, draggableMarker]);

  return (
    <div 
      className={`relative overflow-hidden rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm ${className}`}
      style={{ height }}
    >
      <div ref={mapContainerRef} className="w-full h-full" />
    </div>
  );
};
