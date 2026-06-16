'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useAdminAnalytics, useTriggerAgentRun } from '@/hooks/useQueries';
import { supabase } from '@/lib/supabase';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { SkeletonTable } from '@/components/SkeletonLoader';
import Link from 'next/link';
import { 
  ShieldCheck, 
  Users, 
  FileText, 
  AlertTriangle, 
  RefreshCw, 
  Terminal, 
  Layers,
  MapPin,
  CheckCircle,
  Clock,
  Trash2,
  Server
} from 'lucide-react';

interface SystemUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  latitude: number;
  longitude: number;
}

export default function AdminPanelPage() {
  const router = useRouter();
  const { user, profile } = useAuthStore();
  
  // Navigation tab
  const [activeTab, setActiveTab] = useState<'reports' | 'users' | 'alerts' | 'logs'>('reports');
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [selectedLogs, setSelectedLogs] = useState<string[]>([]);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);

  // Route protection
  useEffect(() => {
    if (profile && profile.role !== 'Admin') {
      router.push('/dashboard');
    }
  }, [profile, router]);

  // Fetch admin stats using React Query
  const { data: analytics, isLoading: analyticsLoading, refetch: refetchAnalytics } = useAdminAnalytics();
  
  // React Query Mutation to trigger agent run
  const triggerAgentMutation = useTriggerAgentRun();

  // Fetch all user profiles directly
  useEffect(() => {
    async function fetchUsers() {
      if (profile?.role !== 'Admin') return;
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .order('role', { ascending: true });
        if (error) throw error;
        setUsers((data as SystemUser[]) || []);
      } catch (err) {
        console.error("Error fetching system profiles:", err);
      } finally {
        setUsersLoading(false);
      }
    }
    fetchUsers();
  }, [profile]);

  if (!user || !profile || profile.role !== 'Admin') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex items-center justify-center">
          <p className="text-slate-500 font-semibold text-sm">Validating administration access...</p>
        </div>
        <Footer />
      </div>
    );
  }

  // Trigger manual LangGraph agent pipeline run
  const handleRunAgents = async (reportId: string) => {
    setSelectedReportId(reportId);
    setSelectedLogs(["Contacting FastAPI backend...", "Initializing LangGraph Agents pipeline..."]);
    
    try {
      const response = await triggerAgentMutation.mutateAsync(reportId);
      if (response && response.logs) {
        setSelectedLogs(response.logs);
      } else {
        setSelectedLogs(prev => [...prev, "Pipeline executed successfully.", "No detailed log array returned."]);
      }
      refetchAnalytics(); // Reload analytics
    } catch (err: any) {
      setSelectedLogs(prev => [...prev, `Pipeline failed: ${err.message || 'Unknown network error'}`]);
    }
  };

  const statusBadges = {
    Pending: 'bg-yellow-50 text-yellow-800 border-yellow-250',
    Processing: 'bg-blue-50 text-blue-800 border-blue-250 animate-pulse',
    Resolved: 'bg-green-50 text-green-800 border-green-250',
    Actioned: 'bg-emerald-50 text-emerald-800 border-emerald-250',
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <ShieldCheck className="h-7 w-7 text-green-600" /> AgriLens AI Administration Portal
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Monitor active diagnostics pipelines, audit user directories, track outbreaks, and manually rerun LangGraph workflows.
            </p>
          </div>
        </div>

        {/* Stats dashboard cards */}
        {analyticsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="h-28 bg-slate-200 rounded-xl animate-pulse"></div>
            <div className="h-28 bg-slate-200 rounded-xl animate-pulse"></div>
            <div className="h-28 bg-slate-200 rounded-xl animate-pulse"></div>
            <div className="h-28 bg-slate-200 rounded-xl animate-pulse"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-3xs font-bold text-slate-400 uppercase tracking-widest">Total Incidents</span>
                <p className="text-2xl font-black text-slate-800 mt-1">{analytics?.total_reports}</p>
              </div>
              <div className="bg-green-50 text-green-600 p-2.5 rounded-xl border border-green-100">
                <FileText className="h-5.5 w-5.5" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-3xs font-bold text-slate-400 uppercase tracking-widest">Crop Alerts</span>
                <p className="text-2xl font-black text-slate-800 mt-1">{analytics?.disease_alerts}</p>
              </div>
              <div className="bg-red-50 text-red-600 p-2.5 rounded-xl border border-red-100">
                <AlertTriangle className="h-5.5 w-5.5" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-3xs font-bold text-slate-400 uppercase tracking-widest">Outbreaks</span>
                <p className="text-2xl font-black text-slate-800 mt-1">{analytics?.active_outbreaks}</p>
              </div>
              <div className="bg-orange-50 text-orange-600 p-2.5 rounded-xl border border-orange-100">
                <Server className="h-5.5 w-5.5" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-3xs font-bold text-slate-400 uppercase tracking-widest">Registered Users</span>
                <p className="text-2xl font-black text-slate-800 mt-1">{users.length}</p>
              </div>
              <div className="bg-blue-50 text-blue-600 p-2.5 rounded-xl border border-blue-100">
                <Users className="h-5.5 w-5.5" />
              </div>
            </div>
          </div>
        )}

        {/* Tab Controls */}
        <div className="border-b border-slate-200 flex space-x-6 text-sm font-semibold">
          <button
            onClick={() => setActiveTab('reports')}
            className={`pb-3 border-b-2 transition-all ${activeTab === 'reports' ? 'border-green-600 text-green-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            All Reports & Runs
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`pb-3 border-b-2 transition-all ${activeTab === 'users' ? 'border-green-600 text-green-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            System Users Directory
          </button>
          <button
            onClick={() => setActiveTab('alerts')}
            className={`pb-3 border-b-2 transition-all ${activeTab === 'alerts' ? 'border-green-600 text-green-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            Disease Containments
          </button>
          {selectedReportId && (
            <button
              onClick={() => setActiveTab('logs')}
              className={`pb-3 border-b-2 transition-all ${activeTab === 'logs' ? 'border-green-600 text-green-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
            >
              LangGraph Run Logs
            </button>
          )}
        </div>

        {/* Tab Contents */}
        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
          
          {/* Reports Management Tab */}
          {activeTab === 'reports' && (
            analyticsLoading ? (
              <SkeletonTable rows={4} cols={5} />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider">
                      <th className="px-6 py-4">Report Details</th>
                      <th className="px-6 py-4">Location</th>
                      <th className="px-6 py-4">Crop Type</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {analytics?.recent_reports.map((report: any) => (
                      <tr key={report.id} className="hover:bg-slate-50/50">
                        <td className="px-6 py-4">
                          <Link href={`/report/${report.id}`} className="flex items-center gap-3 group">
                            {report.image_url && (
                              <img 
                                src={report.image_url} 
                                alt="report thumbnail" 
                                className="w-10 h-10 object-cover rounded-lg border border-slate-100 shrink-0 group-hover:opacity-90 transition-opacity"
                              />
                            )}
                            <div>
                              <span className="font-bold text-slate-850 group-hover:text-green-600 transition-colors block">{report.report_type}</span>
                              <span className="block text-3xs text-slate-400 line-clamp-1 mt-0.5">{report.description}</span>
                            </div>
                          </Link>
                        </td>
                        <td className="px-6 py-4">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-slate-400" />
                            {Number(report.latitude).toFixed(3)}, {Number(report.longitude).toFixed(3)}
                          </span>
                        </td>
                        <td className="px-6 py-4">{report.crop_type || 'N/A'}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full border text-2xs font-bold ${statusBadges[report.status as keyof typeof statusBadges] || 'bg-slate-50'}`}>
                            {report.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => {
                              handleRunAgents(report.id);
                              setActiveTab('logs');
                            }}
                            disabled={triggerAgentMutation.isPending && selectedReportId === report.id}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 hover:border-green-300 rounded-lg text-2xs font-bold shadow-xs transition-all disabled:opacity-50"
                          >
                            <RefreshCw className={`h-3 w-3 ${triggerAgentMutation.isPending && selectedReportId === report.id ? 'animate-spin' : ''}`} />
                            Run Agents
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}

          {/* User Directory Tab */}
          {activeTab === 'users' && (
            usersLoading ? (
              <SkeletonTable rows={4} cols={5} />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider">
                      <th className="px-6 py-4">User Name</th>
                      <th className="px-6 py-4">Email</th>
                      <th className="px-6 py-4">Phone</th>
                      <th className="px-6 py-4">System Role</th>
                      <th className="px-6 py-4">Base Coordinates</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {users.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/50">
                        <td className="px-6 py-4 font-bold text-slate-850">{item.name}</td>
                        <td className="px-6 py-4">{item.email}</td>
                        <td className="px-6 py-4">{item.phone || 'N/A'}</td>
                        <td className="px-6 py-4">
                          <span className="inline-flex px-2 py-0.5 rounded-full text-2xs font-bold bg-green-100 text-green-800 border border-green-200">
                            {item.role}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {item.latitude ? `${Number(item.latitude).toFixed(4)}, ${Number(item.longitude).toFixed(4)}` : 'N/A'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}

          {/* Alerts & Clusters Tab */}
          {activeTab === 'alerts' && (
            analyticsLoading ? (
              <SkeletonTable rows={3} cols={4} />
            ) : (
              <div className="p-6 space-y-6">
                <h3 className="font-bold text-slate-900 text-sm">Containment zone parameters currently configured in the database:</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border border-slate-200/60 rounded-xl p-4 space-y-3 bg-slate-50/50">
                    <span className="text-3xs font-bold text-slate-400 uppercase tracking-widest">Risk alert trigger</span>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Farmers within a 15km radius of a crop disease outbreak cluster automatically receive system notification alerts generated by the LangGraph risk agent.
                    </p>
                  </div>
                  <div className="border border-slate-200/60 rounded-xl p-4 space-y-3 bg-slate-50/50">
                    <span className="text-3xs font-bold text-slate-400 uppercase tracking-widest">Outbreak threshold</span>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      A minimum of 2 reports of the exact same disease in the same 15km quadrant triggers automated quarantine circle generation in crop_alerts.
                    </p>
                  </div>
                </div>
              </div>
            )
          )}

          {/* LangGraph Workflows Logs Console Tab */}
          {activeTab === 'logs' && selectedReportId && (
            <div className="p-6 space-y-4 bg-slate-900 text-slate-200 border-t border-slate-850">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-green-400 flex items-center gap-1.5">
                  <Terminal className="h-4.5 w-4.5" /> LangGraph Agent Execution Pipeline Console
                </span>
                <span className="text-[10px] text-slate-500">Report ID: {selectedReportId}</span>
              </div>
              <div className="font-mono text-3xs space-y-1.5 max-h-80 overflow-y-auto p-4 bg-black/60 rounded-xl border border-slate-850">
                {selectedLogs.length === 0 ? (
                  <p className="text-slate-500">Awaiting workflow execution initiation...</p>
                ) : (
                  selectedLogs.map((log, idx) => (
                    <div key={idx} className="flex gap-2">
                      <span className="text-slate-500">[{idx + 1}]</span>
                      <span className={log.includes('Failed') || log.includes('Error') ? 'text-red-400' : log.includes('Success') || log.includes('Finished') ? 'text-green-400' : 'text-slate-350'}>
                        {log}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

        </div>
      </main>

      <Footer />
    </div>
  );
}
