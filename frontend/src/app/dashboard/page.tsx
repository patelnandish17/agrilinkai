'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useDashboardStore } from '@/store/dashboardStore';
import { useNotificationStore } from '@/store/notificationStore';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { SkeletonCard, SkeletonTable } from '@/components/SkeletonLoader';
import Link from 'next/link';
import { 
  Sprout, 
  AlertTriangle, 
  Users, 
  Bell, 
  Plus, 
  Flame, 
  MapPin, 
  Truck, 
  TrendingUp, 
  ArrowRight,
  FileText,
  AlertCircle,
  Building,
  CheckCircle,
  Clock,
  ExternalLink
} from 'lucide-react';

export default function DashboardPage() {
  const router = useRouter();
  const { user, profile, loading: authLoading } = useAuthStore();
  const { stats, loading: statsLoading, fetchDashboardData } = useDashboardStore();
  const { notifications, unreadCount } = useNotificationStore();

  // Route protection
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  // Fetch dashboard metrics
  useEffect(() => {
    if (user?.id && profile) {
      fetchDashboardData(profile);
    }
  }, [user?.id, profile, fetchDashboardData]);

  if (authLoading || !user || !profile) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-6">
          <div className="h-8 bg-slate-200 rounded w-1/4 animate-pulse"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <SkeletonCard count={4} />
          </div>
          <SkeletonTable rows={4} cols={5} />
        </div>
        <Footer />
      </div>
    );
  }

  // Define status colors
  const statusBadges = {
    Pending: 'bg-yellow-50 text-yellow-800 border-yellow-200',
    Processing: 'bg-blue-50 text-blue-800 border-blue-200 animate-pulse',
    Resolved: 'bg-green-50 text-green-800 border-green-200',
    Actioned: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  };

  const getStatusIcon = (status: string) => {
    if (status === 'Pending') return <Clock className="h-4 w-4 text-yellow-500" />;
    if (status === 'Processing') return <Clock className="h-4 w-4 text-blue-500 animate-spin" />;
    return <CheckCircle className="h-4 w-4 text-emerald-500" />;
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-8">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Hello, {profile.name}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Welcome back to your farm control center. Status: <span className="font-semibold text-green-700 bg-green-50 px-2 py-0.5 rounded border border-green-100">{profile.role}</span>
            </p>
          </div>
          
          {profile.role === 'Farmer' && (
            <Link
              href="/report"
              className="inline-flex items-center gap-2 px-5 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold shadow-md shadow-green-500/10 hover:shadow-green-500/25 transition-all duration-200 shrink-0 self-start sm:self-auto"
            >
              <Plus className="h-5 w-5" /> Submit Farm Report
            </Link>
          )}
        </div>

        {/* Stats Cards Row */}
        {statsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <SkeletonCard count={4} />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Reports */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Reports</span>
                <p className="text-3xl font-black text-slate-800">{stats.totalReports}</p>
                <p className="text-3xs text-slate-500">Submitted incidents</p>
              </div>
              <div className="bg-green-100 text-green-600 p-3 rounded-xl">
                <Sprout className="h-6 w-6" />
              </div>
            </div>

            {/* Disease Alerts */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Disease Alerts</span>
                <p className="text-3xl font-black text-slate-800">{stats.diseaseAlerts}</p>
                <p className="text-3xs text-red-500 font-semibold">Active quarantines</p>
              </div>
              <div className="bg-red-100 text-red-600 p-3 rounded-xl">
                <AlertTriangle className="h-6 w-6" />
              </div>
            </div>

            {/* Biomass Buyers */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Nearby Buyers</span>
                <p className="text-3xl font-black text-slate-800">{stats.nearbyBuyers}</p>
                <p className="text-3xs text-slate-500">Within 100 km radius</p>
              </div>
              <div className="bg-amber-100 text-amber-600 p-3 rounded-xl">
                <Building className="h-6 w-6" />
              </div>
            </div>

            {/* Unread Notifications */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Unread Alerts</span>
                <p className="text-3xl font-black text-slate-800">{stats.unreadNotifications}</p>
                <p className="text-3xs text-slate-500">Notifications pending</p>
              </div>
              <div className="bg-blue-100 text-blue-600 p-3 rounded-xl">
                <Bell className="h-6 w-6" />
              </div>
            </div>
          </div>
        )}

        {/* Dashboard Grid layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Recent Reports & AI Matches */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Recent Reports Section */}
            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center">
                <h2 className="text-lg font-bold text-slate-900">Recent Diagnostic Reports</h2>
                <Link href="/map" className="text-xs font-bold text-green-600 hover:text-green-700 flex items-center gap-1">
                  View Map <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              
              {stats.recentReports.length === 0 ? (
                <div className="p-8 text-center text-slate-500 space-y-3">
                  <FileText className="h-10 w-10 text-slate-300 mx-auto" />
                  <p className="text-sm">You haven't submitted any reports yet.</p>
                  <Link href="/report" className="inline-block text-xs font-bold text-green-600 hover:underline">
                    Submit your first report now
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-slate-150">
                  {stats.recentReports.map((report) => (
                    <Link 
                      href={`/report/${report.id}`} 
                      key={report.id} 
                      className="p-6 flex flex-col sm:flex-row gap-5 items-start hover:bg-slate-50/80 transition-all duration-200 cursor-pointer block"
                    >
                      {report.image_url && (
                        <img 
                          src={report.image_url} 
                          alt={report.report_type} 
                          className="w-full sm:w-28 h-20 object-cover rounded-xl border border-slate-100 shrink-0 shadow-sm"
                        />
                      )}
                      <div className="flex-1 space-y-1.5 w-full">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-800 text-base hover:text-green-600 transition-colors flex items-center gap-1.5">
                            {report.report_type}
                            <span className="text-3xs text-slate-400 font-semibold">(View Details)</span>
                          </span>
                          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusBadges[report.status]}`}>
                            {getStatusIcon(report.status)}
                            {report.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-2">{report.description}</p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-3xs text-slate-400">
                          <span>Report ID: {report.id.substring(0, 8)}</span>
                          <span>•</span>
                          <span>Date: {new Date(report.created_at).toLocaleDateString()}</span>
                          {report.crop_type && (
                            <>
                              <span>•</span>
                              <span className="font-semibold text-green-700">Crop: {report.crop_type}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* AI Recommendation Widget (Waste pricing & buyer matches) */}
            {profile.role === 'Farmer' && stats.recentReports.some(r => r.report_type === 'Agricultural Waste') && (
              <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 space-y-6">
                <div className="flex items-center gap-2 border-b border-slate-50 pb-4">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                  <h2 className="text-lg font-bold text-slate-900">Biomass Buyer Matches & Valuations</h2>
                </div>
                
                {stats.nearestBuyersList.length === 0 ? (
                  <p className="text-xs text-slate-500">No buyers found near your registered location.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {stats.nearestBuyersList.map((buyer, idx) => (
                      <div key={buyer.id} className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 flex flex-col justify-between space-y-4">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="text-3xs font-bold text-green-700 uppercase tracking-widest bg-green-50 px-2 py-0.5 rounded">
                              Match #{idx + 1}
                            </span>
                            <span className="text-xs font-semibold text-slate-500">
                              {buyer.distance_km} km away
                            </span>
                          </div>
                          <h3 className="font-bold text-slate-800 text-sm mt-1">{buyer.company_name}</h3>
                          <p className="text-3xs text-slate-400">Capacity: {buyer.capacity} MT/mo</p>
                        </div>

                        <div className="border-t border-slate-100 pt-3 space-y-2">
                          <div className="flex items-center gap-1 text-3xs text-slate-600">
                            <Truck className="h-3.5 w-3.5 text-slate-400" />
                            <span>Rec: Tractor Trolley</span>
                          </div>
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-400 font-semibold">Est. Payout</span>
                            <span className="font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded text-sm">
                              ₹2,200/MT
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                <div className="flex justify-end pt-2">
                  <Link href="/marketplace" className="text-xs font-bold text-green-600 hover:text-green-700 flex items-center gap-1.5 hover:underline">
                    Access Marketplace <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Schemes & Notifications */}
          <div className="space-y-8">
            
            {/* Government Scheme Matching Widget */}
            <div className="bg-gradient-to-br from-green-950 to-slate-900 rounded-2xl shadow-xl text-white p-6 space-y-6">
              <div className="flex items-center gap-2 border-b border-green-800 pb-4">
                <FileText className="h-5 w-5 text-green-400" />
                <h2 className="text-lg font-bold">Government Subsidies matched</h2>
              </div>
              
              {stats.recommendedSchemes.length === 0 ? (
                <div className="text-center py-6 space-y-2">
                  <AlertCircle className="h-8 w-8 text-green-800 mx-auto" />
                  <p className="text-xs text-slate-400">No scheme matches available yet. Submit a crop or waste report to match subsidies.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {stats.recommendedSchemes.map((scheme, idx) => (
                    <div key={idx} className="bg-white/5 p-4 rounded-xl border border-white/5 space-y-2">
                      <h3 className="font-bold text-green-400 text-sm">{scheme.scheme_name}</h3>
                      <p className="text-2xs text-slate-300 line-clamp-2">{scheme.eligibility_reason}</p>
                      <a 
                        href={scheme.application_link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-green-400 hover:text-green-300 text-2xs font-bold hover:underline"
                      >
                        Apply Online <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Live Notifications Feed */}
            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-800">Alerts & Messages</h2>
                <Link href="/notifications" className="text-2xs font-bold text-slate-500 hover:text-green-600 hover:underline">
                  Go to feed
                </Link>
              </div>

              {notifications.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">
                  No active alerts in your zone.
                </div>
              ) : (
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {notifications.slice(0, 4).map((n) => (
                    <div key={n.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-xs text-slate-800">{n.title}</span>
                        {!n.read && <span className="h-2 w-2 rounded-full bg-red-500"></span>}
                      </div>
                      <p className="text-2xs text-slate-500 line-clamp-2">{n.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
