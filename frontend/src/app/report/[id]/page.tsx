'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useReportDetails, useTriggerAgentRun } from '@/hooks/useQueries';
import { useAuthStore } from '@/store/authStore';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { 
  ArrowLeft, 
  Calendar, 
  MapPin, 
  AlertTriangle, 
  CheckCircle, 
  ExternalLink, 
  FileText, 
  Layers, 
  Loader2, 
  DollarSign, 
  Activity, 
  ShieldAlert,
  Award,
  ChevronRight,
  TrendingUp,
  Cpu,
  Phone,
  MessageCircle
} from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface EvaluationPageProps {
  params: Promise<{ id: string }>;
}

export default function ReportEvaluationPage({ params }: EvaluationPageProps) {
  const router = useRouter();
  const { id } = React.use(params);
  
  const { user, profile } = useAuthStore();
  const { data: report, isLoading, error, refetch } = useReportDetails(id);
  const triggerAgent = useTriggerAgentRun();

  const [farmerProfile, setFarmerProfile] = useState<any>(null);
  const [expressedInterest, setExpressedInterest] = useState(false);
  const [sendingInterest, setSendingInterest] = useState(false);

  useEffect(() => {
    if (profile?.id && report?.ai_result?.interested_buyers) {
      const buyers = report.ai_result.interested_buyers;
      const hasInterest = buyers.some((b: any) => b.buyer_id === profile.id);
      setExpressedInterest(hasInterest);
    }
  }, [profile?.id, report]);

  useEffect(() => {
    async function fetchFarmer() {
      if (report?.user_id) {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', report.user_id)
          .single();
        if (!error && data) {
          setFarmerProfile(data);
        }
      }
    }
    fetchFarmer();
  }, [report?.user_id]);

  const handleExpressInterest = async () => {
    if (!profile?.id) return;
    setSendingInterest(true);
    try {
      const response = await fetch(`${API_URL}/api/reports/${id}/interest`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ buyer_id: profile.id }),
      });

      if (!response.ok) {
        throw new Error('Failed to register interest');
      }

      setExpressedInterest(true);
      refetch();
    } catch (err) {
      console.error("Error expressing interest:", err);
    } finally {
      setSendingInterest(false);
    }
  };

  const [activeTab, setActiveTab] = useState<'diagnosis' | 'schemes' | 'buyers' | 'agent-logs'>('diagnosis');
  const [logs, setLogs] = useState<string[]>([]);
  const [runningAgent, setRunningAgent] = useState(false);

  useEffect(() => {
    if (report?.ai_result && activeTab === 'diagnosis') {
      // Default fallback if tab is empty
    }
  }, [report, activeTab]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-16 w-full flex flex-col items-center justify-center space-y-4">
          <Loader2 className="h-10 w-10 text-green-600 animate-spin" />
          <p className="text-slate-500 font-semibold text-sm">Loading evaluation report details...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-16 w-full text-center space-y-4">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto" />
          <h2 className="text-xl font-bold text-slate-800">Failed to load report</h2>
          <p className="text-slate-500 text-sm">{(error as Error)?.message || 'Report not found or permission denied.'}</p>
          <Link href="/dashboard" className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg font-bold">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const handleManualReRun = async () => {
    setRunningAgent(true);
    setLogs(["Initializing manual agent trigger...", "Connecting to FastAPI agent worker..."]);
    try {
      const result = await triggerAgent.mutateAsync(id);
      if (result?.logs) {
        setLogs(result.logs);
      } else {
        setLogs(prev => [...prev, "Agent pipeline completed with no returned logs."]);
      }
      refetch();
    } catch (err: any) {
      setLogs(prev => [...prev, `Error: ${err.message || 'Workflow run failed'}`]);
    } finally {
      setRunningAgent(false);
    }
  };

  const statusColors: Record<string, string> = {
    Pending: 'bg-yellow-50 text-yellow-800 border-yellow-200',
    Processing: 'bg-blue-50 text-blue-800 border-blue-200 animate-pulse',
    Resolved: 'bg-green-50 text-green-800 border-green-200',
    Actioned: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Failed: 'bg-red-50 text-red-800 border-red-200',
  };

  const severityColors: Record<string, string> = {
    Low: 'bg-green-50 text-green-700 border-green-200',
    Medium: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    High: 'bg-orange-50 text-orange-700 border-orange-200',
    Critical: 'bg-red-50 text-red-700 border-red-200 animate-pulse',
  };

  const aiResult = report.ai_result || {};
  const isWaste = report.report_type === 'Agricultural Waste';
  const confidence = aiResult.confidence_score !== undefined ? Math.round(aiResult.confidence_score * 100) : null;

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      <Navbar />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full space-y-6">
        
        {/* Breadcrumb Back Button */}
        <div>
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-slate-500 hover:text-green-600 font-semibold text-sm transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back to Farm Control Center
          </Link>
        </div>

        {/* Header Section */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-emerald-600"></div>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-green-700 uppercase tracking-widest bg-green-50 px-2.5 py-0.5 rounded border border-green-100">
                Evaluation Panel
              </span>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded border ${statusColors[report.status]}`}>
                {report.status}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Report: {report.report_type}
            </h1>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
              <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {new Date(report.created_at).toLocaleString()}</span>
              <span>•</span>
              <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> Coordinates: {report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleManualReRun}
              disabled={runningAgent || report.status === 'Processing'}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm transition-all disabled:opacity-50"
            >
              {runningAgent ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Cpu className="h-3.5 w-3.5" />}
              Re-Run AI Diagnostics
            </button>
          </div>
        </div>

        {/* Failed Analysis Alert */}
        {report.status === 'Failed' && (
          <div className="bg-red-50 border border-red-200 p-5 rounded-2xl flex items-start gap-4 shadow-sm">
            <div className="bg-red-600 text-white p-2.5 rounded-xl">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-red-800 text-sm">Image Rejected: Invalid Domain</h3>
              <p className="text-xs text-red-700 leading-relaxed">
                {report.ai_result?.error || "Please upload a photo related to crops, agriculture, crop disease, or agricultural waste residue."}
              </p>
            </div>
          </div>
        )}

        {/* Main Split Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Image and Description */}
          <div className="space-y-6">
            
            {/* Biomass Purchase Connection Card for Buyers */}
            {profile?.role === 'Biomass Buyer' && isWaste && (
              <>
                {!expressedInterest ? (
                  <div className="bg-gradient-to-br from-emerald-50 to-green-50/50 p-6 rounded-2xl border border-green-200 shadow-sm space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-green-600 text-white p-2 rounded-xl">
                        <DollarSign className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800 text-sm">Residue Purchase Connection</h3>
                        <p className="text-2xs text-slate-500">Express interest to unlock farmer contact and logistics routing.</p>
                      </div>
                    </div>
                    <button
                      onClick={handleExpressInterest}
                      disabled={sendingInterest}
                      className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-md shadow-green-500/10 hover:shadow-green-500/25 disabled:opacity-50"
                    >
                      {sendingInterest ? <Loader2 className="h-4 w-4 animate-spin" /> : "⚡ Express Interest to Buy"}
                    </button>
                  </div>
                ) : (
                  <div className="bg-white p-6 rounded-2xl border border-green-300 shadow-sm space-y-4 relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-1 bg-green-500"></div>
                    <div className="flex items-center gap-3">
                      <div className="bg-green-50 text-green-700 p-2.5 rounded-xl border border-green-100">
                        <CheckCircle className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-800 text-sm">Interest Registered!</h3>
                        <p className="text-2xs text-slate-500">You are now connected with the farmer directly.</p>
                      </div>
                    </div>
                    
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-2.5">
                      <p className="text-3xs font-bold text-slate-400 uppercase tracking-widest">Farmer Contact Profile</p>
                      <div className="space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">Name:</span>
                          <span className="font-bold text-slate-800">{farmerProfile?.name || "Farmer"}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">Phone Number:</span>
                          <a href={`tel:${farmerProfile?.phone}`} className="font-bold text-green-600 hover:underline">{farmerProfile?.phone || "N/A"}</a>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-500">Email:</span>
                          <a href={`mailto:${farmerProfile?.email}`} className="font-bold text-green-600 hover:underline">{farmerProfile?.email || "N/A"}</a>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <a
                        href={`tel:${farmerProfile?.phone}`}
                        className="py-2.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-center font-bold text-2xs flex items-center justify-center gap-1 transition-all"
                      >
                        <Phone className="h-3.5 w-3.5" /> Call Farmer
                      </a>
                      <a
                        href={`https://wa.me/91${farmerProfile?.phone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-center font-bold text-2xs flex items-center justify-center gap-1 transition-all"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Chat
                      </a>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Interested Buyers Card */}
            {isWaste && profile?.role !== 'Biomass Buyer' && report.ai_result?.interested_buyers && report.ai_result.interested_buyers.length > 0 && (
              <div className="bg-gradient-to-br from-emerald-50/50 to-green-50/20 p-6 rounded-2xl border border-green-200 shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <div className="bg-green-600 text-white p-2.5 rounded-xl">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm">Interested Biomass Buyers</h3>
                    <p className="text-2xs text-slate-500">These buyers have expressed interest in buying this residue.</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {report.ai_result.interested_buyers.map((buyer: any, idx: number) => (
                    <div key={idx} className="bg-white p-4 rounded-xl border border-slate-150 space-y-3 shadow-sm">
                      <div>
                        <h4 className="font-extrabold text-slate-800 text-xs">{buyer.company_name}</h4>
                        <p className="text-3xs text-slate-400">Contact Person: {buyer.contact_person}</p>
                        <p className="text-3xs text-slate-400">Email: {buyer.email || 'N/A'}</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2">
                        {buyer.phone ? (
                          <>
                            <a
                              href={`tel:${buyer.phone}`}
                              className="py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-center font-bold text-3xs flex items-center justify-center gap-1 transition-all"
                            >
                              <Phone className="h-3 w-3" /> Call Buyer
                            </a>
                            <a
                              href={`https://wa.me/91${buyer.phone}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-center font-bold text-3xs flex items-center justify-center gap-1 transition-all"
                            >
                              <MessageCircle className="h-3 w-3" /> WhatsApp
                            </a>
                          </>
                        ) : (
                          <span className="col-span-2 text-3xs text-center text-slate-400">No phone contact provided</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Image Card */}
            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100">
                <h2 className="text-sm font-bold text-slate-800">Submitted Photo</h2>
              </div>
              <div className="aspect-video relative bg-slate-100 flex items-center justify-center">
                {report.image_url ? (
                  <img 
                    src={report.image_url} 
                    alt="Report agricultural evidence"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-8 text-slate-400 space-y-2">
                    <Layers className="h-8 w-8 mx-auto text-slate-300" />
                    <p className="text-xs">No photo submitted.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Description Card */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-slate-800 border-b border-slate-50 pb-2">Farmer Description</h2>
              <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
                {report.description || "No description provided by farmer."}
              </p>
            </div>
          </div>

          {/* Right Column: AI Analysis & Tab Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tabs Selector */}
            <div className="flex border-b border-slate-200 overflow-x-auto gap-2">
              <button
                onClick={() => setActiveTab('diagnosis')}
                className={`py-3 px-4 font-bold text-xs uppercase tracking-wider shrink-0 transition-all border-b-2 ${
                  activeTab === 'diagnosis' 
                    ? 'border-green-600 text-green-600' 
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                AI Diagnosis
              </button>
              <button
                onClick={() => setActiveTab('schemes')}
                className={`py-3 px-4 font-bold text-xs uppercase tracking-wider shrink-0 transition-all border-b-2 ${
                  activeTab === 'schemes' 
                    ? 'border-green-600 text-green-600' 
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                Matched Subsidies
              </button>
              {isWaste && (
                <button
                  onClick={() => setActiveTab('buyers')}
                  className={`py-3 px-4 font-bold text-xs uppercase tracking-wider shrink-0 transition-all border-b-2 ${
                    activeTab === 'buyers' 
                      ? 'border-green-600 text-green-600' 
                      : 'border-transparent text-slate-400 hover:text-slate-600'
                  }`}
                >
                  Biomass Buyers
                </button>
              )}
              <button
                onClick={() => setActiveTab('agent-logs')}
                className={`py-3 px-4 font-bold text-xs uppercase tracking-wider shrink-0 transition-all border-b-2 ${
                  activeTab === 'agent-logs' 
                    ? 'border-green-600 text-green-600' 
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                Workflow Agent Logs
              </button>
            </div>

            {/* Tab Body */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-sm min-h-[300px]">
              
              {/* TAB 1: AI DIAGNOSIS */}
              {activeTab === 'diagnosis' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-50 pb-4">
                    <h3 className="font-bold text-slate-800 text-base">Gemini Vision AI Evaluation</h3>
                    {confidence !== null && (
                      <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded">
                        Confidence: {confidence}%
                      </span>
                    )}
                  </div>

                  {!aiResult.disease_or_waste ? (
                    <div className="text-center py-12 text-slate-400 space-y-2">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto text-green-600" />
                      <p className="text-sm">AI Analysis is pending. Run AI diagnostics above to begin.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div>
                          <span className="text-3xs font-bold text-slate-400 uppercase tracking-widest block">Issue Classification</span>
                          <p className="font-black text-slate-800 text-lg mt-0.5">{aiResult.disease_or_waste}</p>
                        </div>
                        <div>
                          <span className="text-3xs font-bold text-slate-400 uppercase tracking-widest block">Crop Identified</span>
                          <p className="font-bold text-slate-700 text-sm mt-0.5 bg-slate-50 px-2.5 py-1 rounded inline-block">
                            {aiResult.crop_type || report.crop_type || 'N/A'}
                          </p>
                        </div>
                        <div>
                          <span className="text-3xs font-bold text-slate-400 uppercase tracking-widest block">Severity Metric</span>
                          <span className={`inline-block text-xs font-bold px-2.5 py-0.5 rounded border mt-1 ${severityColors[aiResult.severity || 'Medium']}`}>
                            {aiResult.severity || 'Medium'}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <span className="text-3xs font-bold text-slate-400 uppercase tracking-widest block">Estimated Volume / Cover</span>
                          <p className="font-bold text-slate-800 text-sm mt-0.5">{aiResult.estimated_volume || 'N/A'}</p>
                        </div>
                        {confidence !== null && (
                          <div>
                            <span className="text-3xs font-bold text-slate-400 uppercase tracking-widest block mb-2">Confidence Level</span>
                            <div className="w-full bg-slate-100 rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${confidence >= 80 ? 'bg-green-600' : confidence >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`}
                                style={{ width: `${confidence}%` }}
                              ></div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: MATCHED SUBSIDIES */}
              {activeTab === 'schemes' && (
                <div className="space-y-6">
                  <div className="border-b border-slate-50 pb-4">
                    <h3 className="font-bold text-slate-800 text-base">Matched Government Subsidies & Benefits</h3>
                    <p className="text-2xs text-slate-400 mt-1">Based on diagnostic crop types and severity results from your report.</p>
                  </div>

                  {!aiResult.scheme_recommendations || aiResult.scheme_recommendations.length === 0 ? (
                    <div className="text-center py-12 text-slate-400 space-y-2">
                      <Award className="h-8 w-8 mx-auto text-slate-300" />
                      <p className="text-xs">No direct subsidy matches for this report. Run diagnostics to re-evaluate.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {aiResult.scheme_recommendations.map((scheme: any, idx: number) => (
                        <div key={idx} className="bg-slate-50 p-5 rounded-xl border border-slate-200/60 space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="font-black text-slate-800 text-sm">{scheme.scheme_name}</h4>
                            <a 
                              href={scheme.application_link} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="text-2xs font-bold text-green-600 hover:text-green-700 flex items-center gap-1"
                            >
                              Apply Online <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{scheme.description}</p>
                          <div className="bg-white p-3 rounded-lg border border-slate-100 space-y-1">
                            <span className="text-3xs font-bold text-green-700 uppercase tracking-widest block">Eligibility Reason</span>
                            <p className="text-2xs text-slate-500">{scheme.eligibility_reason}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: BIOMASS BUYERS */}
              {activeTab === 'buyers' && isWaste && (
                <div className="space-y-6">
                  <div className="border-b border-slate-50 pb-4">
                    <h3 className="font-bold text-slate-800 text-base">Biomass Energy Buyers Matching</h3>
                    <p className="text-2xs text-slate-400 mt-1">Direct logistics matches for residues (Straw, Bagasse, Husks).</p>
                  </div>

                  {!aiResult.resource_recommendations || !aiResult.resource_recommendations.nearest_buyers || aiResult.resource_recommendations.nearest_buyers.length === 0 ? (
                    <div className="text-center py-12 text-slate-400 space-y-2">
                      <TrendingUp className="h-8 w-8 mx-auto text-slate-300" />
                      <p className="text-xs">No buyers matched for this residue type yet. Try updating your report details.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4 bg-green-50 p-4 rounded-xl border border-green-100 mb-2">
                        <div>
                          <span className="text-3xs font-bold text-green-800 uppercase block">Est. Market Value</span>
                          <span className="text-base font-black text-green-900">₹{aiResult.resource_recommendations.estimated_price_inr || '2,200'} / MT</span>
                        </div>
                        <div>
                          <span className="text-3xs font-bold text-green-800 uppercase block">Transport Mode</span>
                          <span className="text-xs font-bold text-green-900 block mt-1">{aiResult.resource_recommendations.transport_recommendation || 'Tractor Trolley'}</span>
                        </div>
                      </div>

                      <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Matched Buying Centers</h4>
                      <div className="divide-y divide-slate-150">
                        {aiResult.resource_recommendations.nearest_buyers.map((buyer: any, idx: number) => (
                          <div key={idx} className="py-4 flex items-center justify-between gap-4">
                            <div>
                              <p className="font-bold text-slate-800 text-sm">{buyer.company_name}</p>
                              <p className="text-2xs text-slate-400">Contact: {buyer.contact_person} • {buyer.phone}</p>
                            </div>
                            <span className="text-xs font-semibold text-slate-500 bg-slate-50 px-2.5 py-1 rounded shrink-0">
                              {buyer.distance_km} km away
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: AGENT WORKFLOW LOGS */}
              {activeTab === 'agent-logs' && (
                <div className="space-y-4">
                  <div className="border-b border-slate-50 pb-2 flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-800 text-base">LangGraph Workflow Agent Logs</h3>
                      <p className="text-2xs text-slate-400 mt-1">Execution history of the autonomous coordination network.</p>
                    </div>
                    {runningAgent && (
                      <span className="text-3xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100 animate-pulse flex items-center gap-1">
                        <Activity className="h-3 w-3 animate-spin" /> RUNNING PIPELINE
                      </span>
                    )}
                  </div>

                  <div className="bg-slate-900 rounded-xl p-4 font-mono text-2xs text-slate-200 space-y-1.5 max-h-[350px] overflow-y-auto border border-slate-900 shadow-inner">
                    {logs.length > 0 ? (
                      logs.map((log, index) => (
                        <div key={index} className="flex gap-2">
                          <span className="text-slate-500 select-none">[{index + 1}]</span>
                          <span className={log.includes("Error") ? "text-red-400" : log.includes("Success") ? "text-green-400" : "text-slate-200"}>{log}</span>
                        </div>
                      ))
                    ) : report.ai_result ? (
                      <div className="text-slate-400 italic">No live execution logs stored. Press "Re-Run AI Diagnostics" to watch agents run in real-time.</div>
                    ) : (
                      <div className="text-slate-400 italic">Diagnostics have not run yet. Click "Re-Run AI Diagnostics" above.</div>
                    )}
                  </div>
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
