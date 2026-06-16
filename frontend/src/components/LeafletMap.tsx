'use client';

import dynamic from 'next/dynamic';
import React from 'react';
import { MapPin } from 'lucide-react';

// Dynamically import MapInner with SSR disabled to prevent Leaflet 'window is not defined' error.
const MapInner = dynamic(() => import('./MapInner'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full min-h-[400px] bg-slate-100 rounded-xl border border-slate-200/50 flex flex-col items-center justify-center gap-3 animate-pulse">
      <div className="bg-slate-200 p-4 rounded-full">
        <MapPin className="h-8 w-8 text-slate-400 animate-bounce" />
      </div>
      <span className="text-sm font-semibold text-slate-500">Loading interactive satellite maps...</span>
    </div>
  ),
});

interface LeafletMapProps {
  center?: [number, number];
  zoom?: number;
  reports?: any[];
  buyers?: any[];
  alerts?: any[];
  clusters?: any[];
  userLocation?: [number, number];
}

export default function LeafletMap({
  center = [20.5937, 78.9629], // Default center to India center
  zoom = 5,
  reports = [],
  buyers = [],
  alerts = [],
  clusters = [],
  userLocation,
}: LeafletMapProps) {
  return (
    <div className="w-full h-full relative" style={{ minHeight: '400px' }}>
      <MapInner
        center={center}
        zoom={zoom}
        reports={reports}
        buyers={buyers}
        alerts={alerts}
        clusters={clusters}
        userLocation={userLocation}
      />
    </div>
  );
}
