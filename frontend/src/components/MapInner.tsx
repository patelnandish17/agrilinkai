'use client';

import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { AlertTriangle, MapPin, Building, Flame, Trash2 } from 'lucide-react';

// Reset Leaflet icon compatibility
const getCustomIcon = (color: string) => {
  return L.divIcon({
    html: `<div class="flex items-center justify-center w-8 h-8 rounded-full shadow-lg border-2 border-white" style="background-color: ${color}; transform: translate(-50%, -50%);">
             <div class="w-3 h-3 rounded-full bg-white animate-pulse"></div>
           </div>`,
    className: 'custom-leaflet-icon',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
};

const icons = {
  disease: getCustomIcon('#ef4444'), // Red
  waste: getCustomIcon('#f59e0b'),    // Amber/Gold
  dumping: getCustomIcon('#64748b'),  // Slate
  buyer: getCustomIcon('#22c55e'),    // Green
  user: getCustomIcon('#3b82f6'),     // Blue
};

interface MapInnerProps {
  center: [number, number];
  zoom: number;
  reports: any[];
  buyers: any[];
  alerts: any[];
  clusters: any[];
  userLocation?: [number, number];
}

// Helper component to center map on new location
function MapRecenter({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
}

export default function MapInner({
  center,
  zoom,
  reports,
  buyers,
  alerts,
  clusters,
  userLocation,
}: MapInnerProps) {
  return (
    <div className="w-full h-full relative">
      <MapContainer 
        center={center} 
        zoom={zoom} 
        scrollWheelZoom={true}
        className="w-full h-full min-h-[400px] rounded-xl overflow-hidden border border-slate-200/50"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapRecenter center={center} />

        {/* User Current Location Marker */}
        {userLocation && (
          <Marker position={userLocation} icon={icons.user}>
            <Popup>
              <div className="p-1 font-semibold text-blue-600 text-xs">
                Your Farm Location
              </div>
            </Popup>
          </Marker>
        )}

        {/* Reports Markers */}
        {reports.map((report) => {
          let icon = icons.waste;
          let colorClass = "text-amber-600";
          if (report.report_type === 'Crop Disease') {
            icon = icons.disease;
            colorClass = "text-red-600";
          } else if (report.report_type === 'Illegal Dumping') {
            icon = icons.dumping;
            colorClass = "text-slate-600";
          }

          return (
            <Marker 
              key={report.id} 
              position={[Number(report.latitude), Number(report.longitude)]}
              icon={icon}
            >
              <Popup>
                <div className="p-2 space-y-2 max-w-[200px]">
                  <div className="flex items-center gap-1.5 font-bold text-sm text-slate-800">
                    {report.report_type === 'Crop Disease' && <AlertTriangle className="h-4 w-4 text-red-500" />}
                    {report.report_type === 'Agricultural Waste' && <Flame className="h-4 w-4 text-amber-500" />}
                    {report.report_type === 'Illegal Dumping' && <Trash2 className="h-4 w-4 text-slate-500" />}
                    <span>{report.report_type}</span>
                  </div>
                  {report.image_url && (
                    <img 
                      src={report.image_url} 
                      alt="Report image" 
                      className="w-full h-20 object-cover rounded-md border border-slate-100"
                    />
                  )}
                  <p className="text-xs text-slate-600 line-clamp-2">{report.description}</p>
                  <div className="text-[10px] text-slate-400 bg-slate-50 p-1 rounded">
                    Status: <span className="font-semibold text-slate-700">{report.status}</span><br />
                    Crop: <span className="font-semibold text-slate-700">{report.crop_type || 'N/A'}</span>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Biomass Buyers Markers */}
        {buyers.map((buyer) => (
          <Marker 
            key={buyer.id} 
            position={[Number(buyer.latitude), Number(buyer.longitude)]}
            icon={icons.buyer}
          >
            <Popup>
              <div className="p-2 space-y-1 max-w-[200px]">
                <div className="flex items-center gap-1 font-bold text-sm text-green-700">
                  <Building className="h-4 w-4" />
                  <span>{buyer.company_name}</span>
                </div>
                <p className="text-xs text-slate-500">Contact: {buyer.contact_person}</p>
                <p className="text-xs text-slate-500">Phone: {buyer.phone}</p>
                <div className="text-[10px] text-slate-400 bg-slate-50 p-1 rounded">
                  Capacity: <span className="font-semibold text-slate-700">{buyer.capacity} MT/mo</span><br />
                  Accepts: <span className="font-semibold text-slate-700">{(buyer.accepted_waste_types || []).join(', ')}</span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Crop Alert / Outbreak Cluster Circles */}
        {alerts.map((alert) => (
          <Circle
            key={alert.id}
            center={[Number(alert.latitude), Number(alert.longitude)]}
            radius={Number(alert.radius_km || 15) * 1000} // Radius in meters
            pathOptions={{
              color: alert.severity === 'Critical' ? '#dc2626' : '#ef4444',
              fillColor: alert.severity === 'Critical' ? '#ef4444' : '#f87171',
              fillOpacity: 0.15,
              weight: 1.5,
              dashArray: '5, 5'
            }}
          >
            <Popup>
              <div className="p-2 text-center">
                <span className="font-bold text-xs text-red-600 uppercase tracking-wide bg-red-50 px-1.5 py-0.5 rounded border border-red-100">
                  {alert.severity} Risk Outbreak
                </span>
                <p className="font-bold text-sm text-slate-800 mt-1">{alert.disease_name}</p>
                <p className="text-xs text-slate-500 mt-0.5">Affected Radius: {alert.radius_km} km</p>
              </div>
            </Popup>
          </Circle>
        ))}
      </MapContainer>
    </div>
  );
}
