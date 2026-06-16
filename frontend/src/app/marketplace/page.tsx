'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/store/authStore';
import { useReports, useBiomassBuyers } from '@/hooks/useQueries';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { SkeletonTable } from '@/components/SkeletonLoader';
import { 
  ShoppingBag, 
  Search, 
  MapPin, 
  Phone, 
  Flame, 
  TrendingUp, 
  Building, 
  Filter,
  DollarSign,
  Truck
} from 'lucide-react';
import { calculate_haversine } from '@/utils/geo';

export default function MarketplacePage() {
  const router = useRouter();
  const { user, profile } = useAuthStore();

  // Route protection
  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  // Filter states
  const [wasteFilter, setWasteFilter] = useState('All');
  const [maxDistance, setMaxDistance] = useState<number>(150); // in km
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch real-time data
  const { data: reports = [], isLoading: reportsLoading } = useReports();
  const { data: buyers = [], isLoading: buyersLoading } = useBiomassBuyers();

  if (!user || !profile) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
          <SkeletonTable />
        </div>
        <Footer />
      </div>
    );
  }

  const userLat = profile.latitude || 12.9716;
  const userLng = profile.longitude || 77.5946;

  // Process and filter Agricultural Waste Listings (Submitted by Farmers)
  const wasteListings = reports
    .filter((r: any) => r.report_type === 'Agricultural Waste')
    .map((r: any) => {
      const dist = calculate_haversine(userLat, userLng, Number(r.latitude), Number(r.longitude));
      
      // Try to parse volume
      let volumeVal = 1.0;
      const volStr = r.ai_result?.estimated_volume || '1.0 MT';
      try {
        const nums = volStr.match(/\d+\.?\d*/);
        if (nums) volumeVal = parseFloat(nums[0]);
      } catch (e) {}

      // Calculate price (e.g. base price ₹2200 per MT)
      const basePrice = 2200;
      const estPrice = Math.round(volumeVal * basePrice);

      return {
        ...r,
        distance_km: Math.round(dist * 10) / 10,
        volume_mt: volumeVal,
        estimated_price: estPrice
      };
    })
    .filter((item: any) => {
      // Filter by waste type
      const crop = item.crop_type || 'Other';
      if (wasteFilter !== 'All' && crop.toLowerCase() !== wasteFilter.toLowerCase()) {
        return false;
      }
      // Filter by search query
      if (searchQuery && !item.description?.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      return true;
    });

  // Process and filter Biomass Buyers
  const activeBuyers = buyers
    .map((b: any) => {
      const dist = calculate_haversine(userLat, userLng, Number(b.latitude), Number(b.longitude));
      return {
        ...b,
        distance_km: Math.round(dist * 10) / 10
      };
    })
    .filter((buyer: any) => buyer.distance_km <= maxDistance)
    .sort((a: any, b: any) => a.distance_km - b.distance_km);

  const isLoading = reportsLoading || buyersLoading;

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <ShoppingBag className="h-8 w-8 text-green-600" /> Crop Residue & Biomass Marketplace
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Connect directly with industrial biomass energy buyers. Avoid stubble burning, trade residues, and earn payout incentives.
            </p>
          </div>
        </div>

        {/* Filters Header bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-1 text-slate-400 text-xs font-bold uppercase">
              <Filter className="h-4 w-4" /> Filter Listings:
            </div>
            
            {/* Waste Type selector */}
            <select
              value={wasteFilter}
              onChange={(e) => setWasteFilter(e.target.value)}
              className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 outline-none"
            >
              <option value="All">All Residues</option>
              <option value="Rice">Rice Straw</option>
              <option value="Wheat">Wheat Straw</option>
              <option value="Sugarcane">Sugarcane Bagasse</option>
              <option value="Cotton">Cotton Stalk</option>
            </select>

            {/* Max distance slider */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500">Max Distance:</span>
              <input
                type="range"
                min="10"
                max="300"
                step="10"
                value={maxDistance}
                onChange={(e) => setMaxDistance(Number(e.target.value))}
                className="w-24 accent-green-600"
              />
              <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">{maxDistance} km</span>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search descriptions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:bg-white focus:border-green-600 transition-all"
            />
          </div>
        </div>

        {/* Marketplace layouts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left: Crop Residue listings (2 Columns) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Flame className="h-5 w-5 text-amber-500" /> Active Residue Listings ({wasteListings.length})
              </h2>
            </div>

            {isLoading ? (
              <SkeletonTable rows={4} cols={4} />
            ) : wasteListings.length === 0 ? (
              <div className="bg-white p-12 text-center rounded-2xl border border-slate-200/60 shadow-sm space-y-3">
                <Flame className="h-10 w-10 text-slate-300 mx-auto" />
                <p className="text-sm text-slate-500">No active residue listings found matching filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {wasteListings.map((listing: any) => (
                  <Link 
                    href={`/report/${listing.id}`}
                    key={listing.id} 
                    className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-all duration-200 cursor-pointer block group"
                  >
                    <div>
                      {listing.image_url && (
                        <div className="relative overflow-hidden h-40 border-b border-slate-100">
                          <img 
                            src={listing.image_url} 
                            alt="residue image" 
                            className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300"
                          />
                        </div>
                      )}
                      <div className="p-6 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                            {listing.crop_type} Residue
                          </span>
                          <span className="text-xs font-semibold text-slate-400">
                            {listing.distance_km} km away
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 line-clamp-3">{listing.description}</p>
                      </div>
                    </div>

                    <div className="space-y-0.5">
                      <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                        <div className="space-y-0.5">
                          <span className="text-3xs text-slate-400 font-bold uppercase">Estimated Yield</span>
                          <p className="font-bold text-slate-700 text-sm">{listing.volume_mt} Metric Tons</p>
                        </div>
                        <div className="space-y-0.5 text-right">
                          <span className="text-3xs text-slate-400 font-bold uppercase">Estimated Payout</span>
                          <p className="font-bold text-green-600 text-base">₹{listing.estimated_price}</p>
                        </div>
                      </div>

                      {/* Buyer Interest Status CTA */}
                      {profile?.role === 'Biomass Buyer' && (
                        <div className="px-6 pb-4 pt-1 border-t border-slate-100/50 bg-slate-50/50">
                          {listing.ai_result?.interested_buyers?.some((b: any) => b.buyer_id === profile.id) ? (
                            <div className="w-full py-2 bg-green-50 text-green-700 rounded-lg text-center font-bold text-2xs border border-green-200 flex items-center justify-center gap-1.5">
                              <span>⚡ Purchase Connection Active</span>
                            </div>
                          ) : (
                            <div className="w-full py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-center font-bold text-2xs flex items-center justify-center gap-1.5 transition-all shadow-sm">
                              <span>View Details & Express Interest</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Right: Biomass Buyers Directory (1 Column) */}
          <div className="space-y-6">
            <div className="border-b border-slate-200 pb-3">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Building className="h-5 w-5 text-green-600" /> Bio-Energy Buyers ({activeBuyers.length})
              </h2>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                <div className="h-24 bg-slate-200 rounded-xl animate-pulse"></div>
                <div className="h-24 bg-slate-200 rounded-xl animate-pulse"></div>
              </div>
            ) : activeBuyers.length === 0 ? (
              <div className="bg-white p-8 text-center rounded-2xl border border-slate-200/60 shadow-sm text-xs text-slate-500">
                No buyers found within {maxDistance} km of your coordinates.
              </div>
            ) : (
              <div className="space-y-4">
                {activeBuyers.map((buyer: any) => (
                  <div key={buyer.id} className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-sm space-y-4">
                    <div className="space-y-1">
                      <div className="flex justify-between items-start">
                        <h3 className="font-bold text-slate-800 text-sm">{buyer.company_name}</h3>
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-3xs font-semibold bg-green-50 text-green-800 border border-green-200">
                          {buyer.distance_km} km away
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-3xs text-slate-400">
                        <MapPin className="h-3 w-3" />
                        <span>Coordinates: {Number(buyer.latitude).toFixed(4)}, {Number(buyer.longitude).toFixed(4)}</span>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1.5 text-xs text-slate-600">
                      <div>
                        Accepted: <span className="font-semibold text-slate-700">{(buyer.accepted_waste_types || []).join(', ')}</span>
                      </div>
                      <div>
                        Capacity: <span className="font-semibold text-slate-700">{buyer.capacity} MT/month</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                      <div className="flex flex-col text-slate-500 text-3xs">
                        <span>Contact Person</span>
                        <span className="font-bold text-slate-700">{buyer.contact_person}</span>
                      </div>
                      <a 
                        href={`tel:${buyer.phone}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg text-xs font-bold border border-green-200 transition-all"
                      >
                        <Phone className="h-3.5 w-3.5" /> Call Buyer
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
