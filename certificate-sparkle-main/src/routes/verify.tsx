import { createFileRoute } from '@tanstack/react-router';
import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { CheckCircle, XCircle, Search, Loader2, Award, Calendar } from 'lucide-react';

// Connect directly using your environment keys
// Replace with the exact connection credentials from your active Supabase dashboard
const supabaseUrl = "https://kzxywexckoasvpaiinzp.supabase.co";  
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6eHl3ZXhja29hc3ZwYWlpbnpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUzNTY5OTQsImV4cCI6MjEwMDkzMjk5NH0.lAnuTql-ceqIf5Dh6C3YNKwNTsbNwArA90W9vU6uVW8"; 

// Leave this line exactly as it is right below them
const supabase = createClient(supabaseUrl, supabaseAnonKey);


interface Certificate {
  participant_name: string;
  organisation_name: string;
  issue_date: string;
  unique_code: string;
}

// 1. Tell TanStack Router that this page expects a search parameter like (?code=XYZ)
type CertificateSearch = {
  code?: string;
};

// Update this exact block inside src/routes/verify.tsx
export const Route = createFileRoute('/verify')({
  component: VerifyComponent,
  validateSearch: (search: Record<string, unknown>): CertificateSearch => {
    return {
      code: typeof search.code === 'string' ? search.code : undefined,
    };
  },
});


function VerifyComponent() {
  // 2. Read the code directly using TanStack Router's hook
  const { code } = Route.useSearch();
  
  const [codeInputValue, setCodeInputValue] = useState<string>(code || '');
  const [status, setStatus] = useState<'IDLE' | 'LOADING' | 'SUCCESS' | 'NOT_FOUND'>('IDLE');
  const [fetchedData, setFetchedData] = useState<Certificate | null>(null);

  // Automatically search if the code is passed in the URL (?code=XYZ)
  useEffect(() => {
    if (code) {
      setCodeInputValue(code);
      executeLookup(code);
    }
  }, [code]);

    const executeLookup = async (targetCode: string) => {
    if (!targetCode.trim()) return;
    setStatus('LOADING');
    setFetchedData(null);

    try {
      const { data, error } = await supabase
        .from('certificates')
        .select('participant_name, organisation_name, issue_date, unique_code')
        .eq('unique_code', targetCode.trim())
        .maybeSingle();

      // --- ADD THESE LOG LINES FOR DEBUGGING ---
      console.log("Database Response Data:", data);
      console.log("Database Response Error:", error);

      if (data) {
        setFetchedData(data);
        setStatus('SUCCESS');
      } else {
        setStatus('NOT_FOUND');
      }
    } catch (err) {
      console.error("Catch block exception:", err);
      setStatus('NOT_FOUND');
    }
  };


  return (
    <div className="min-h-screen bg-[#0a0512] text-slate-100 flex flex-col items-center justify-center p-6 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-950/20 via-[#0a0512] to-[#0a0512]">
      <div className="w-full max-w-xl bg-[#140c22]/80 backdrop-blur-xl border border-purple-500/10 rounded-2xl p-8 shadow-2xl">
        
        <div className="flex flex-col items-center text-center mb-8">
          <div className="h-14 w-14 bg-gradient-to-br from-pink-500 to-violet-600 rounded-2xl flex items-center justify-center mb-4">
            <Award className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Secure Verification Portal</h1>
          <p className="text-slate-400 text-sm mt-2">Enter the validation sequence or scan the system QR code.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <input
            type="text"
            placeholder="e.g., CERT-2026-897F"
            value={codeInputValue}
            onChange={(e) => setCodeInputValue(e.target.value)}
            className="flex-1 bg-[#0a0512] border border-purple-500/20 focus:border-pink-500/60 rounded-xl px-4 py-3.5 text-white placeholder-slate-600 focus:outline-none"
          />
          <button
            onClick={() => executeLookup(codeInputValue)}
            className="bg-gradient-to-r from-pink-500 via-purple-600 to-violet-700 text-white font-semibold px-6 py-3.5 rounded-xl flex items-center justify-center gap-2"
          >
            {status === 'LOADING' ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Search className="w-5 h-5" />Verify</>}
          </button>
        </div>

        {status === 'SUCCESS' && fetchedData && (
          <div className="space-y-6">
            <div className="flex flex-col items-center justify-center pt-2">
              <CheckCircle className="w-24 h-24 text-emerald-400 animate-bounce drop-shadow-[0_0_15px_rgba(52,211,153,0.4)]" />
              <h2 className="text-2xl font-bold text-emerald-400 mt-4">Verified Authentic!</h2>
            </div>

            <div className="bg-[#0a0512]/60 border border-emerald-500/20 rounded-xl p-5 space-y-4">
              <div>
                <label className="text-[11px] text-slate-500 uppercase tracking-widest block font-medium">Participant Name</label>
                <span className="text-base font-semibold text-slate-200">{fetchedData.participant_name}</span>
              </div>
              <div className="border-t border-purple-500/5 pt-3">
                <label className="text-[11px] text-slate-500 uppercase tracking-widest block font-medium">Organisation</label>
                <span className="text-base font-semibold text-slate-200">{fetchedData.organisation_name}</span>
              </div>
              <div className="border-t border-purple-500/5 pt-3">
                <label className="text-[11px] text-slate-500 uppercase tracking-widest block font-medium">Date of Issue</label>
                <span className="text-base font-semibold text-slate-200">{fetchedData.issue_date}</span>
              </div>
            </div>
          </div>
        )}

        {status === 'NOT_FOUND' && (
          <div className="p-6 bg-rose-500/5 border border-rose-500/20 rounded-xl text-center space-y-3">
            <div className="flex justify-center"><XCircle className="w-16 h-16 text-rose-500" /></div>
            <h3 className="text-lg font-bold text-rose-400">Invalid Identification Target</h3>
            <p className="text-xs text-slate-400">No matching records found for this code in our database.</p>
          </div>
        )}

      </div>
    </div>
  );
}
