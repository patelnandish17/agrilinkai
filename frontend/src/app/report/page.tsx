'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useReportStore } from '@/store/reportStore';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { 
  Sprout, 
  Upload, 
  MapPin, 
  Loader2, 
  Image as ImageIcon,
  Flame,
  AlertTriangle,
  Trash2,
  CheckCircle,
  FileText,
  ChevronDown
} from 'lucide-react';

export default function ReportPage() {
  const router = useRouter();
  const { user, profile } = useAuthStore();
  const { uploadImage, submitReport, error: storeError } = useReportStore();

  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Form states
  const [reportType, setReportType] = useState<'Agricultural Waste' | 'Crop Disease' | 'Illegal Dumping'>('Agricultural Waste');
  const [description, setDescription] = useState('');
  const [cropType, setCropType] = useState('Rice');
  const [latitude, setLatitude] = useState<number | ''>('');
  const [longitude, setLongitude] = useState<number | ''>('');
  const [locationStatus, setLocationStatus] = useState<'idle' | 'detecting' | 'success' | 'error'>('idle');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Route protection
  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  // Autofill geolocation on mount
  useEffect(() => {
    detectLocation();
  }, []);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus('error');
      setFormError('Geolocational coordinates are required. Your browser does not support Geolocation.');
      return;
    }

    setLocationStatus('detecting');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude);
        setLongitude(position.coords.longitude);
        setLocationStatus('success');
        setFormError(null);
      },
      (error) => {
        console.warn("Geolocation permission error:", error.message);
        setLocationStatus('error');
        setFormError('Failed to capture geolocation. Please type your coordinates manually.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setLoading(true);
    setFormError(null);
    setToastMessage(null);

    if (latitude === '' || longitude === '') {
      setFormError('Coordinates are required to match regional buyers and containment zones.');
      setLoading(false);
      return;
    }

    try {
      // 1. Upload photo to Supabase Storage if file exists
      let imageUrl = '';
      if (imageFile) {
        setToastMessage("Uploading image to Supabase Storage...");
        imageUrl = await uploadImage(imageFile);
      }

      // 2. Submit report
      setToastMessage("Submitting report and starting diagnostic agents...");
      await submitReport({
        user_id: user.id,
        report_type: reportType,
        image_url: imageUrl,
        description,
        crop_type: reportType === 'Illegal Dumping' ? 'N/A' : cropType,
        latitude: Number(latitude),
        longitude: Number(longitude)
      });

      setToastMessage("Success! Diagnostic triggered. Redirecting...");
      setTimeout(() => {
        router.push('/dashboard');
      }, 1500);

    } catch (err: any) {
      setFormError(err.message || 'Failed to submit report. Please try again.');
      setToastMessage(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        {/* Toast Toast alerts */}
        {toastMessage && (
          <div className="fixed top-20 right-4 bg-slate-900 text-white text-xs font-bold px-4 py-3 rounded-xl shadow-xl z-50 border border-slate-800 flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin text-green-400" />
            <span>{toastMessage}</span>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-xl overflow-hidden">
          <div className="bg-slate-900 text-white p-6 relative">
            {/* Design accents */}
            <div className="absolute top-0 right-0 p-4 text-green-500/20">
              <Sprout className="h-24 w-24" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight">Submit New Farm Diagnostic Report</h1>
            <p className="text-slate-400 text-xs mt-1">
              Provide farm issues with coordinates. Our AI agents will instantly process diagnostics and link matching buyer agents.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            
            {/* Error notifications */}
            {(formError || storeError) && (
              <div className="p-4 bg-red-50 text-red-800 text-xs font-semibold rounded-xl border border-red-200 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
                <span>{formError || storeError}</span>
              </div>
            )}

            {/* Report Type Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase">Report Category</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={() => setReportType('Agricultural Waste')}
                  className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 font-bold transition-all text-xs ${
                    reportType === 'Agricultural Waste'
                      ? 'border-green-600 bg-green-50 text-green-700 shadow-sm'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  <Flame className="h-5 w-5" />
                  <span>Agricultural Waste</span>
                </button>

                <button
                  type="button"
                  onClick={() => setReportType('Crop Disease')}
                  className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 font-bold transition-all text-xs ${
                    reportType === 'Crop Disease'
                      ? 'border-green-600 bg-green-50 text-green-700 shadow-sm'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  <AlertTriangle className="h-5 w-5" />
                  <span>Crop Disease</span>
                </button>

                <button
                  type="button"
                  onClick={() => setReportType('Illegal Dumping')}
                  className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-2 font-bold transition-all text-xs ${
                    reportType === 'Illegal Dumping'
                      ? 'border-green-600 bg-green-50 text-green-700 shadow-sm'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  <Trash2 className="h-5 w-5" />
                  <span>Illegal Dumping</span>
                </button>
              </div>
            </div>

            {/* Crop Type Selector (Only for Waste or Disease) */}
            {reportType !== 'Illegal Dumping' && (
              <div className="space-y-2 animate-fadeIn">
                <label className="block text-xs font-bold text-slate-700 uppercase">Crop Type</label>
                <div className="relative">
                  <select
                    value={cropType}
                    onChange={(e) => setCropType(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:bg-white focus:border-green-600 focus:ring-2 focus:ring-green-500/20 transition-all appearance-none cursor-pointer font-semibold"
                  >
                    <option value="Rice">Rice / Paddy</option>
                    <option value="Wheat">Wheat</option>
                    <option value="Sugarcane">Sugarcane</option>
                    <option value="Corn">Corn / Maize</option>
                    <option value="Cotton">Cotton</option>
                    <option value="Mustard">Mustard</option>
                    <option value="Coconut">Coconut</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
                    <ChevronDown className="h-4 w-4" />
                  </div>
                </div>
              </div>
            )}

            {/* Description */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase">Issue Description / Notes</label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  reportType === 'Agricultural Waste'
                    ? 'E.g., 3.5 tons of paddy straw residues ready after harvesting. Need buyers for green power generation...'
                    : reportType === 'Crop Disease'
                    ? 'E.g., Yellow spots visible on the leaves of wheat, spreading slowly in block B...'
                    : 'E.g., Industrial waste dumping reported on agricultural border. Plastic bags and chemical spray cans...'
                }
                className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:bg-white focus:border-green-600 focus:ring-2 focus:ring-green-500/20 transition-all"
              />
            </div>

            {/* Image Upload */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase">Upload Verification Picture</label>
              <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl p-6 hover:bg-slate-50/50 transition-colors relative cursor-pointer group">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                {imagePreview ? (
                  <div className="space-y-2 text-center">
                    <img 
                      src={imagePreview} 
                      alt="Upload preview" 
                      className="max-h-40 object-contain rounded-lg border border-slate-100 shadow-sm mx-auto"
                    />
                    <p className="text-2xs text-slate-400">Click or drag another file to replace</p>
                  </div>
                ) : (
                  <div className="space-y-2 text-center text-slate-500">
                    <div className="bg-slate-100 p-3 rounded-full inline-block group-hover:scale-105 transition-transform">
                      <Upload className="h-5 w-5 text-slate-400" />
                    </div>
                    <p className="text-xs font-bold">Upload plant/waste image</p>
                    <p className="text-3xs text-slate-400">PNG, JPG or JPEG up to 10MB</p>
                  </div>
                )}
              </div>
            </div>

            {/* Geolocation Input fields */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 uppercase">Geographical Coordinates (Mandatory)</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="relative">
                  <span className="absolute left-3 top-3 text-2xs font-semibold text-slate-400">LAT:</span>
                  <input
                    type="number"
                    step="any"
                    required
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="E.g., 29.9695"
                    className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:bg-white focus:border-green-600 transition-all"
                  />
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-2xs font-semibold text-slate-400">LNG:</span>
                  <input
                    type="number"
                    step="any"
                    required
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value === '' ? '' : Number(e.target.value))}
                    placeholder="E.g., 76.8783"
                    className="w-full pl-12 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 outline-none focus:bg-white focus:border-green-600 transition-all"
                  />
                </div>
                <button
                  type="button"
                  onClick={detectLocation}
                  className="sm:col-span-2 flex items-center justify-center gap-1.5 py-2.5 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg text-xs font-bold border border-green-200 transition-all"
                >
                  <MapPin className="h-4 w-4" />
                  {locationStatus === 'detecting' ? 'Scanning GPS coordinates...' : 'Auto-Capture Location GPS'}
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="border-t border-slate-100 pt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => router.push('/dashboard')}
                className="px-5 py-3 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-semibold transition-colors text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold flex items-center gap-2 shadow-md shadow-green-500/10 hover:shadow-green-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    <span>Submit Diagnostic Report</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
