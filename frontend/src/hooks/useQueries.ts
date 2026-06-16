import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Helper for HTTP requests
async function fetcher(url: string, options?: RequestInit) {
  const res = await fetch(url, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Network request failed' }));
    throw new Error(err.detail || 'Network request failed');
  }
  return res.json();
}

// 1. Hook to fetch all reports or user-specific reports
export function useReports(userId?: string) {
  const url = userId 
    ? `${API_URL}/api/reports?user_id=${userId}`
    : `${API_URL}/api/reports`;

  return useQuery({
    queryKey: ['reports', userId || 'all'],
    queryFn: () => fetcher(url),
    refetchInterval: 30000, // Reduced to 30 seconds to save database performance
  });
}

// 2. Hook to fetch single report details
export function useReportDetails(reportId: string) {
  return useQuery({
    queryKey: ['report', reportId],
    queryFn: () => fetcher(`${API_URL}/api/reports/${reportId}`),
    enabled: !!reportId,
    staleTime: 60000, // Cache report detail views for 1 minute
  });
}

// 3. Hook to fetch crop alerts
export function useCropAlerts() {
  return useQuery({
    queryKey: ['crop_alerts'],
    queryFn: () => fetcher(`${API_URL}/api/alerts`),
    refetchInterval: 60000, // Reduced to 60 seconds
  });
}

// 4. Hook to fetch biomass buyers (with distance calculation if coords supplied)
export function useBiomassBuyers(lat?: number, lng?: number) {
  const queryParams = (lat !== undefined && lng !== undefined)
    ? `?latitude=${lat}&longitude=${lng}`
    : '';

  return useQuery({
    queryKey: ['biomass_buyers', lat, lng],
    queryFn: () => fetcher(`${API_URL}/api/buyers${queryParams}`),
    staleTime: 300000, // Cache buyers for 5 minutes since they rarely change
  });
}

// 5. Hook to fetch government schemes
export function useGovernmentSchemes() {
  return useQuery({
    queryKey: ['government_schemes'],
    queryFn: () => fetcher(`${API_URL}/api/schemes`),
    staleTime: 600000, // Cache schemes for 10 minutes (static database rows)
  });
}

// 6. Hook to fetch notifications for a user
export function useNotifications(userId: string) {
  return useQuery({
    queryKey: ['notifications', userId],
    queryFn: () => fetcher(`${API_URL}/api/notifications?user_id=${userId}`),
    enabled: !!userId,
    refetchInterval: 15000, // Reduced polling load to 15 seconds
  });
}

// 7. Hook to fetch admin analytics
export function useAdminAnalytics() {
  return useQuery({
    queryKey: ['admin_analytics'],
    queryFn: () => fetcher(`${API_URL}/api/admin/analytics`),
    refetchInterval: 45000, // Reduced polling load to 45 seconds
  });
}

// 8. Mutation to manually trigger agent run
export function useTriggerAgentRun() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (reportId: string) => fetcher(`${API_URL}/api/agents/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ report_id: reportId })
    }),
    onSuccess: (data, reportId) => {
      // Invalidate queries to reload data
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      queryClient.invalidateQueries({ queryKey: ['report', reportId] });
      queryClient.invalidateQueries({ queryKey: ['admin_analytics'] });
    }
  });
}
