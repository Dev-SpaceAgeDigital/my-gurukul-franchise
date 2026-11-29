'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Fingerprint, Loader2 } from 'lucide-react';

export default function FranchiseLoginPage() {
  const router = useRouter();
  const [franchiseId, setFranchiseId] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ franchiseId, password, rememberMe }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.error || 'Invalid Franchise ID or password.');
      } else {
        router.push('/dashboard');
      }
    } catch {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#f4f7fc]">
      {/* Left Deep Navy Brand Panel (Desktop) */}
      <div className="hidden lg:flex lg:col-span-6 bg-[#081530] text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full border-[32px] border-white/[0.04] pointer-events-none" />
        <div className="absolute -right-12 top-16 w-72 h-72 rounded-full border-[24px] border-white/[0.03] pointer-events-none" />

        <div>
          <img src="/my-gurukul.png" alt="My Gurukul" className="h-14 w-auto object-contain brightness-110" />
        </div>

        <div className="space-y-6 max-w-md z-10">
          <h1 className="text-4xl xl:text-5xl font-black tracking-tight leading-[1.12]">
            Grow your network <br />
            of <span className="text-[#6b9eff]">schools.</span>
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed font-medium">
            Sign your MOU digitally, onboard institutions and track every connected school, milestone and payout.
          </p>

          <ul className="space-y-2.5 text-xs font-medium text-slate-200 pt-2">
            <li className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
              <span>100% digital payments, zero cash</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
              <span>Real-time onboarding milestones</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
              <span>Student data stays private</span>
            </li>
          </ul>
        </div>

        <div className="text-xs text-slate-400 font-medium">
          franchise.my-gurukul.org · E-contracts under IT Act 2000, Sec 10A
        </div>
      </div>

      {/* Right Login Card */}
      <div className="lg:col-span-6 flex flex-col items-center justify-center p-6 sm:p-12 bg-[#f8faff]">
        <div className="w-full max-w-sm space-y-6">
          {/* Mobile Logo Header */}
          <div className="lg:hidden flex justify-start">
            <div className="bg-[#081530] rounded-2xl px-4 py-2.5 inline-flex items-center">
              <img src="/my-gurukul.png" alt="My Gurukul" className="h-10 w-auto object-contain brightness-110" />
            </div>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-black text-[#081530] tracking-tight">
              <span className="lg:hidden">Welcome back</span>
              <span className="hidden lg:inline">Franchise login</span>
            </h2>
            <p className="text-xs font-medium text-slate-500">
              <span className="lg:hidden">Sign in to manage your institutions and schools.</span>
              <span className="hidden lg:inline">Use the Franchise ID and password shared by My-Gurukul.</span>
            </p>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#081530] mb-1.5">Franchise ID</label>
              <input
                type="text"
                required
                value={franchiseId}
                onChange={(e) => setFranchiseId(e.target.value)}
                placeholder="e.g. MGF-0001"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#5b8def] focus:ring-4 focus:ring-blue-500/10 transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#081530] mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#5b8def] focus:ring-4 focus:ring-blue-500/10 transition-all"
              />
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="hidden lg:inline-flex items-center gap-2 text-slate-600 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>Remember me</span>
              </label>
              <span className="lg:hidden" />
              <a href="mailto:support@my-gurukul.org" className="font-bold text-[#081530] underline">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#73a4f7] hover:bg-[#5b8def] disabled:opacity-60 text-[#081530] font-extrabold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              <span>Sign in</span>
            </button>

            <button
              type="button"
              onClick={() => setError('Passkey / Fingerprint login can be enabled after your first password sign-in.')}
              className="lg:hidden w-full py-3 rounded-xl bg-white border border-slate-200 text-[#081530] font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Fingerprint size={16} />
              <span>Use fingerprint</span>
            </button>
          </form>

          <p className="text-center text-xs text-slate-400 font-medium pt-2">
            <span className="lg:hidden">franchise.my-gurukul.org</span>
            <span className="hidden lg:inline">Need help? Contact franchise support.</span>
          </p>
        </div>
      </div>
    </div>
  );
}

