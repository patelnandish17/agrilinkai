import { create } from 'zustand';
import { supabase } from '@/lib/supabase';

export interface Report {
  id: string;
  user_id: string;
  report_type: 'Agricultural Waste' | 'Crop Disease' | 'Illegal Dumping';
  image_url: string;
  description: string;
  crop_type: string;
  latitude: number;
  longitude: number;
  status: 'Pending' | 'Processing' | 'Resolved' | 'Actioned';
  ai_result: {
    crop_type?: string;
    disease_or_waste?: string;
    severity?: string;
    estimated_volume?: string;
    confidence_score?: number;
    scheme_recommendations?: Array<{
      scheme_name: string;
      description: string;
      eligibility_reason: string;
      application_instructions: string;
      application_link: string;
    }>;
    resource_recommendations?: {
      waste_type?: string;
      volume_mt?: number;
      estimated_price_inr?: number;
      transport_recommendation?: string;
      nearest_buyers?: Array<{
        company_name: string;
        contact_person: string;
        phone: string;
        distance_km: number;
      }>;
    };
  };
  created_at: string;
}

interface ReportState {
  reports: Report[];
  selectedReport: Report | null;
  loading: boolean;
  error: string | null;
  fetchReports: (userId?: string) => Promise<void>;
  fetchReportById: (id: string) => Promise<Report | null>;
  uploadImage: (file: File) => Promise<string>;
  submitReport: (reportData: Omit<Report, 'id' | 'status' | 'ai_result' | 'created_at'>) => Promise<Report>;
}

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const useReportStore = create<ReportState>((set, get) => ({
  reports: [],
  selectedReport: null,
  loading: false,
  error: null,

  fetchReports: async (userId?: string) => {
    set({ loading: true, error: null });
    try {
      let query = supabase.from('reports').select('*');
      
      if (userId) {
        query = query.eq('user_id', userId);
      }
      
      const { data, error } = await query.order('created_at', { ascending: false });
      if (error) throw error;
      
      set({ reports: (data as Report[]) || [] });
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch reports' });
    } finally {
      set({ loading: false });
    }
  },

  fetchReportById: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('reports')
        .select('*')
        .eq('id', id)
        .single();
        
      if (error) throw error;
      
      const report = data as Report;
      set({ selectedReport: report });
      return report;
    } catch (err: any) {
      set({ error: err.message || 'Failed to fetch report details' });
      return null;
    } finally {
      set({ loading: false });
    }
  },

  uploadImage: async (file: File) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
    const filePath = `${fileName}`;

    // Upload to 'report-images' bucket
    const { data, error } = await supabase.storage
      .from('report-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      throw new Error(`Storage upload failed: ${error.message}`);
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('report-images')
      .getPublicUrl(filePath);

    return publicUrl;
  },

  submitReport: async (reportData) => {
    set({ loading: true, error: null });
    try {
      // 1. Save report in Supabase DB directly
      const { data, error: dbError } = await supabase
        .from('reports')
        .insert([{
          ...reportData,
          status: 'Pending',
          ai_result: {}
        }])
        .select()
        .single();

      if (dbError) throw dbError;
      const insertedReport = data as Report;

      // Update the local list
      set((state) => ({
        reports: [insertedReport, ...state.reports]
      }));

      // 2. Trigger backend FastAPI analysis & agents workflow (run asynchronously)
      try {
        fetch(`${BACKEND_URL}/api/analyze`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ report_id: insertedReport.id }),
        }).then(res => {
          if (!res.ok) console.error("Failed to trigger backend analysis");
        }).catch(err => {
          console.error("Network error triggering backend analysis:", err);
        });
      } catch (triggerErr) {
        console.error("Error triggering analysis:", triggerErr);
      }

      return insertedReport;
    } catch (err: any) {
      set({ error: err.message || 'Failed to submit report' });
      throw err;
    } finally {
      set({ loading: false });
    }
  }
}));
