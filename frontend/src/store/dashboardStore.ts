import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import { Report } from './reportStore';
import { Notification } from './notificationStore';
import { Profile } from './authStore';
import { calculate_haversine } from '@/utils/geo'; // We will create this simple utility

export interface DashboardStats {
  totalReports: number;
  diseaseAlerts: number;
  nearbyBuyers: number;
  unreadNotifications: number;
  recentReports: Report[];
  recommendedSchemes: any[];
  nearestBuyersList: any[];
}

interface DashboardState {
  stats: DashboardStats;
  loading: boolean;
  error: string | null;
  fetchDashboardData: (profile: Profile | null) => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  stats: {
    totalReports: 0,
    diseaseAlerts: 0,
    nearbyBuyers: 0,
    unreadNotifications: 0,
    recentReports: [],
    recommendedSchemes: [],
    nearestBuyersList: []
  },
  loading: false,
  error: null,

  fetchDashboardData: async (profile: Profile | null) => {
    if (!profile) return;
    set({ loading: true, error: null });

    try {
      const userLat = profile.latitude || 12.9716;
      const userLng = profile.longitude || 77.5946;

      // Run queries in parallel to drastically improve page loading speed
      const [reportsResult, alertsResult, buyersResult, notifResult] = await Promise.all([
        supabase
          .from('reports')
          .select('*', { count: 'exact' })
          .eq('user_id', profile.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('crop_alerts')
          .select('*', { count: 'exact', head: true }),
        supabase
          .from('biomass_buyers')
          .select('*'),
        supabase
          .from('notifications')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', profile.id)
          .eq('read', false)
      ]);

      if (reportsResult.error) throw reportsResult.error;
      if (alertsResult.error) throw alertsResult.error;
      if (buyersResult.error) throw buyersResult.error;
      if (notifResult.error) throw notifResult.error;

      const userReports = reportsResult.data;
      const reportsCount = reportsResult.count;
      const alertsCount = alertsResult.count;
      const buyersData = buyersResult.data;
      const unreadCount = notifResult.count;

      // Calculate distance for each buyer and filter/sort
      const buyersList = (buyersData || []).map(b => {
        const dist = calculate_haversine(userLat, userLng, Number(b.latitude), Number(b.longitude));
        return { ...b, distance_km: Math.round(dist * 10) / 10 };
      });

      // Sort by distance
      const sortedBuyers = buyersList.sort((a, b) => a.distance_km - b.distance_km);
      // count nearby buyers (within 100km)
      const nearbyBuyersCount = sortedBuyers.filter(b => b.distance_km <= 100).length;

      // 5. Gather all scheme recommendations from the user's reports
      const reports = (userReports as Report[]) || [];
      const schemes: any[] = [];
      reports.forEach(r => {
        if (r.ai_result?.scheme_recommendations) {
          r.ai_result.scheme_recommendations.forEach(s => {
            // Avoid duplicates
            if (!schemes.some(existing => existing.scheme_name === s.scheme_name)) {
              schemes.push({
                ...s,
                report_id: r.id,
                report_type: r.report_type,
                crop_type: r.crop_type
              });
            }
          });
        }
      });

      set({
        stats: {
          totalReports: reportsCount || 0,
          diseaseAlerts: alertsCount || 0,
          nearbyBuyers: nearbyBuyersCount || buyersData?.length || 0,
          unreadNotifications: unreadCount || 0,
          recentReports: reports.slice(0, 5),
          recommendedSchemes: schemes.slice(0, 4),
          nearestBuyersList: sortedBuyers.slice(0, 3)
        }
      });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch dashboard statistics' });
    } finally {
      set({ loading: false });
    }
  }
}));
