'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useReports, useBiomassBuyers, useCropAlerts } from '@/hooks/useQueries';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LeafletMap from '@/components/LeafletMap';
import { SkeletonDetails } from '@/components/SkeletonLoader';
import { 
  MapPin, 
  Flame, 
  AlertTriangle, 
  Trash2, 
  Building, 
  Layers, 
  Map as MapIcon,
  CircleDot,
  Loader2
} from 'lucide-react';

export default function MapPage() {
  const router = useRouter();
  const { user, profile } = useAuthStore();

  // Route protection
  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  // Filter states
  const [filterDisease, setFilterDisease] = useState(true);
  const [filterWaste, setFilterWaste] = useState(true);
  const [filterDumping, setFilterDumping] = useState(true);
  const [filterBuyers, setFilterBuyers] = useState(true);
  const [filterAlerts, setFilterAlerts] = useState(true);

  // Fetch real-time data
  const { data: reports = [], isLoading: reportsLoading } = useReports();
  const { data: buyers = [], isLoading: buyersLoading } = useBiomassBuyers();
  const { data: alerts = [], isLoading: alertsLoading } = useCropAlerts();

  if (!user || !profile) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
          <SkeletonDetails />
        </div>
        <Footer />
      </div>
    );
  }

  // Filter reports
  const filteredReports = reports.filter((r: any) => {
    if (r.report_type === 'Crop Disease' && !filterDisease) return false;
    if (r.report_type === 'Agricultural Waste' && !filterWaste) return false;
    if (r.report_type === 'Illegal Dumping' && !filterDumping) return false;
    return true;
  });

  // Filter buyers
  const filteredBuyers = filterBuyers ? buyers : [];

  // Filter alerts
  const filteredAlerts = filterAlerts ? alerts : [];

  // Map centering: check if farmer coordinates exist, otherwise default to India center
  const centerLat = profile.latitude ? Number(profile.latitude) : 20.5937;
  const centerLng = profile.longitude ? Number(profile.longitude) : 78.9629;
  const mapCenter: [number, number] = [centerLat, centerLng];
  const mapZoom = profile.latitude ? 10 : 5;

  const isLoading = reportsLoading || buyersLoading || alertsLoading;

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <MapIcon className="h-7 w-7 text-green-600" /> Geospatial Agricultural Intelligence Map
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Visualize live agricultural incidents, disease alerts, biomass buyers, and quarantine zones across India.
            </p>
          </div>
          {isLoading && (
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 bg-white px-3 py-1.5 rounded-lg border border-slate-200 shadow-sm shrink-0 self-start sm:self-auto">
              <Loader2 className="h-4 w-4 animate-spin text-green-600" />
              <span>Fetching live markers...</span>
            </div>
          )}
        </div>

        {/* Map Container and Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 flex-1">
          
          {/* Controls Panel */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm space-y-6 lg:col-span-1 h-fit">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Layers className="h-4 w-4 text-slate-400" /> Filter Layers
            </h2>

            <div className="space-y-4">
              {/* Crop Disease */}
              <label className="flex items-center justify-between p-2.5 hover:bg-slate-50 rounded-xl cursor-pointer border border-transparent hover:border-slate-100 transition-all">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                    <AlertTriangle className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-xs font-bold text-slate-700">Crop Diseases</span>
                </div>
                <input
                  type="checkbox"
                  checked={filterDisease}
                  onChange={(e) => setFilterDisease(e.target.checked)}
                  className="rounded text-green-600 focus:ring-green-500 h-4 w-4"
                />
              </label>

              {/* Active Outbreaks */}
              <label className="flex items-center justify-between p-2.5 hover:bg-slate-50 rounded-xl cursor-pointer border border-transparent hover:border-slate-100 transition-all">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-red-50 border border-red-200 flex items-center justify-center text-red-500">
                    <CircleDot className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-xs font-bold text-slate-700">Outbreak Zones</span>
                </div>
                <input
                  type="checkbox"
                  checked={filterAlerts}
                  onChange={(e) => setFilterAlerts(e.target.checked)}
                  className="rounded text-green-600 focus:ring-green-500 h-4 w-4"
                />
              </label>

              {/* Agricultural Waste */}
              <label className="flex items-center justify-between p-2.5 hover:bg-slate-50 rounded-xl cursor-pointer border border-transparent hover:border-slate-100 transition-all">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
                    <Flame className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-xs font-bold text-slate-700">Residue Listings</span>
                </div>
                <input
                  type="checkbox"
                  checked={filterWaste}
                  onChange={(e) => setFilterWaste(e.target.checked)}
                  className="rounded text-green-600 focus:ring-green-500 h-4 w-4"
                />
              </label>

              {/* Biomass Buyers */}
              <label className="flex items-center justify-between p-2.5 hover:bg-slate-50 rounded-xl cursor-pointer border border-transparent hover:border-slate-100 transition-all">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                    <Building className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-xs font-bold text-slate-700">Biomass Buyers</span>
                </div>
                <input
                  type="checkbox"
                  checked={filterBuyers}
                  onChange={(e) => setFilterBuyers(e.target.checked)}
                  className="rounded text-green-600 focus:ring-green-500 h-4 w-4"
                />
              </label>

              {/* Illegal Dumping */}
              <label className="flex items-center justify-between p-2.5 hover:bg-slate-50 rounded-xl cursor-pointer border border-transparent hover:border-slate-100 transition-all">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                    <Trash2 className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-xs font-bold text-slate-700">Illegal Dumping</span>
                </div>
                <input
                  type="checkbox"
                  checked={filterDumping}
                  onChange={(e) => setFilterDumping(e.target.checked)}
                  className="rounded text-green-600 focus:ring-green-500 h-4 w-4"
                />
              </label>
            </div>

            {/* Statistics Brief */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-2">
              <h3 className="text-2xs font-bold text-slate-500 uppercase tracking-widest">Active Pins Displayed</h3>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>Diseases: <span className="font-bold text-slate-700">{reports.filter((r: any) => r.report_type === 'Crop Disease').length}</span></div>
                <div>Buyers: <span className="font-bold text-slate-700">{buyers.length}</span></div>
                <div>Residues: <span className="font-bold text-slate-700">{reports.filter((r: any) => r.report_type === 'Agricultural Waste').length}</span></div>
                <div>Outbreaks: <span className="font-bold text-slate-700">{alerts.length}</span></div>
              </div>
            </div>
          </div>

          {/* Map View Panel */}
          <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden lg:col-span-3 flex flex-col min-h-[400px]">
            <LeafletMap 
              center={mapCenter}
              zoom={mapZoom}
              reports={filteredReports}
              buyers={filteredBuyers}
              alerts={filteredAlerts}
              userLocation={profile.latitude ? [Number(profile.latitude), Number(profile.longitude)] : undefined}
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
