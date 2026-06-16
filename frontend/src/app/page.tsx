'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/store/authStore';
import { 
  Sprout, 
  Flame, 
  Map, 
  TrendingUp, 
  ShieldCheck, 
  ArrowRight,
  Database,
  Search,
  MessageSquare,
  Users,
  Award
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function LandingPage() {
  const { user } = useAuthStore();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-800">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-green-50/50 via-white to-white py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Column */}
            <motion.div 
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="space-y-6 text-left"
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 border border-green-200">
                <Sprout className="h-3.5 w-3.5" /> Powered by Gemini Vision & LangGraph
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-tight">
                AI-Powered <br />
                <span className="text-green-600 bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">Agricultural Intelligence</span> <br />
                for India's Farms
              </h1>
              <p className="text-lg text-slate-600 max-w-lg">
                Submit farm issues instantly. Let our autonomous AI agents diagnose diseases, coordinate crop residue trading with local buyers, and unlock government subsidies automatically.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href={user ? "/dashboard" : "/login?signup=true"}
                  className="px-6 py-3.5 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-green-500/25 hover:shadow-green-500/35 transition-all duration-200"
                >
                  Get Started Free <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  href="/login"
                  className="px-6 py-3.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-semibold transition-colors duration-200"
                >
                  Farmer Login
                </Link>
              </div>
            </motion.div>

            {/* Right Column: Dynamic Mockup */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative flex justify-center"
            >
              <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-100 p-6 glow-green">
                <div className="absolute -top-3 -right-3 bg-green-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-md">
                  Active Outbreak Alert
                </div>
                <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                  <div className="bg-red-100 p-2.5 rounded-xl text-red-600">
                    <Flame className="h-5 w-5 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 text-sm">Rice Leaf Blast Diagnostic</h3>
                    <p className="text-xs text-slate-400">Haryana District (Zone B)</p>
                  </div>
                </div>
                <div className="py-4 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Crop Type:</span>
                    <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">Rice (Paddy)</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Severity:</span>
                    <span className="font-semibold text-red-700 bg-red-50 px-2 py-0.5 rounded">High (25km alert radius)</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500">Biomass Buyers Nearby:</span>
                    <span className="font-semibold text-green-700 bg-green-50 px-2 py-0.5 rounded">3 Match Found</span>
                  </div>
                </div>
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 space-y-2">
                  <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Matched Subsidy</p>
                  <p className="text-xs font-semibold text-slate-800">PM Crop Insurance (PMFBY)</p>
                  <p className="text-[10px] text-slate-500">Report successfully routed. Eligible claim window is active.</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-slate-50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-12">
          <div className="space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              End-to-End AgriTech Ecosystem
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Our full-stack suite addresses stubble burning, disease control, and agricultural finance in a unified, AI-driven interface.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow duration-200 text-left space-y-4">
              <div className="bg-green-100 text-green-600 p-3 rounded-xl inline-block">
                <Sprout className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Instant Gemini Analysis</h3>
              <p className="text-sm text-slate-600">
                Upload images of crops, residue, or dumps. Get instantaneous crop types, disease names, severity metrics, and volume estimations.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow duration-200 text-left space-y-4">
              <div className="bg-green-100 text-green-600 p-3 rounded-xl inline-block">
                <Map className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Interactive Risk Mapping</h3>
              <p className="text-sm text-slate-600">
                Visualize live crop disease outbreaks, illegal dumpings, and nearby biomass purchasing depots on a high-fidelity geospatial map.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow duration-200 text-left space-y-4">
              <div className="bg-green-100 text-green-600 p-3 rounded-xl inline-block">
                <TrendingUp className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Biomass Marketplace</h3>
              <p className="text-sm text-slate-600">
                Sell agricultural residues (paddy straw, husks, sugarcane bagasse) directly to energy buyers, avoiding stubble-burning penalties.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Autonomous AI Agents Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-16">
          <div className="space-y-4">
            <span className="text-xs font-bold text-green-600 uppercase tracking-widest bg-green-50 px-3 py-1 rounded-full">Autonomous Workflows</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              Meet the LangGraph AI Agents
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Every report submission triggers our specialized AI agents, which collaborate in the background to analyze, alert, and match schemes.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Agent 1 */}
            <div className="bg-gradient-to-b from-green-50/30 to-white p-8 rounded-2xl border border-slate-100 text-left space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-green-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl">
                Agent 01
              </div>
              <div className="bg-green-100 text-green-700 p-2.5 rounded-lg inline-block text-xs font-bold">
                Resource Allocation
              </div>
              <h3 className="text-lg font-bold text-slate-800">Biomass Routing Agent</h3>
              <p className="text-xs text-slate-600">
                Automatically scans crop residues, calculates optimal sale pricing, finds nearby biomass buyers using Haversine formulas, and provides logistics recommendations.
              </p>
            </div>

            {/* Agent 2 */}
            <div className="bg-gradient-to-b from-red-50/20 to-white p-8 rounded-2xl border border-slate-100 text-left space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl">
                Agent 02
              </div>
              <div className="bg-red-100 text-red-700 p-2.5 rounded-lg inline-block text-xs font-bold">
                Epidemic Control
              </div>
              <h3 className="text-lg font-bold text-slate-800">Risk Mitigation Agent</h3>
              <p className="text-xs text-slate-600">
                Monitors regional disease reports. When density thresholds are met, it logs active outbreaks, registers containment circles, and issues real-time warnings to surrounding farms.
              </p>
            </div>

            {/* Agent 3 */}
            <div className="bg-gradient-to-b from-blue-50/20 to-white p-8 rounded-2xl border border-slate-100 text-left space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-blue-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl">
                Agent 03
              </div>
              <div className="bg-blue-100 text-blue-700 p-2.5 rounded-lg inline-block text-xs font-bold">
                Financing & Support
              </div>
              <h3 className="text-lg font-bold text-slate-800">Government Schemes Agent</h3>
              <p className="text-xs text-slate-600">
                Correlates farm data and diagnostic reports against national subsidy criteria (PM-KISAN, CRM Scheme, PMFBY). Generates exact eligibility briefs and application steps.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Metrics */}
      <section className="py-16 bg-green-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="space-y-1">
              <p className="text-4xl font-extrabold">12K+</p>
              <p className="text-xs text-green-200 uppercase tracking-wider">Farmers Supported</p>
            </div>
            <div className="space-y-1">
              <p className="text-4xl font-extrabold">4.5M</p>
              <p className="text-xs text-green-200 uppercase tracking-wider">Tons Residue Recycled</p>
            </div>
            <div className="space-y-1">
              <p className="text-4xl font-extrabold">85%</p>
              <p className="text-xs text-green-200 uppercase tracking-wider">Disease Containment Speed</p>
            </div>
            <div className="space-y-1">
              <p className="text-4xl font-extrabold">₹3.2Cr</p>
              <p className="text-xs text-green-200 uppercase tracking-wider">Farmer Income Generated</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-extrabold text-slate-900">Frequently Asked Questions</h2>
            <p className="text-sm text-slate-500">Have questions about AgriLens AI? Here are the answers.</p>
          </div>

          <div className="space-y-6 divide-y divide-slate-100">
            <div className="pt-6">
              <h3 className="text-base font-bold text-slate-800">How does the crop disease analyzer work?</h3>
              <p className="text-xs text-slate-500 mt-2">
                You simply snap and upload a photo of the affected plant leaf. Our system transmits this to the Gemini Vision API, which detects the crop type, disease name, and provides high-accuracy diagnostic metadata.
              </p>
            </div>

            <div className="pt-6">
              <h3 className="text-base font-bold text-slate-800">What happens when I list agricultural waste?</h3>
              <p className="text-xs text-slate-500 mt-2">
                Our Resource Allocation Agent calculates the physical volume, determines optimal pricing, finds nearby biomass buyers via coordinates, and guides you on transport logistics like tractor trolley suitability.
              </p>
            </div>

            <div className="pt-6">
              <h3 className="text-base font-bold text-slate-800">Are the government schemes matches real?</h3>
              <p className="text-xs text-slate-500 mt-2">
                Yes. Our platform checks your profile and diagnostic records against active Indian agricultural schemes, providing eligibility criteria and links to officially apply.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
