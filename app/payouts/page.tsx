'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import FranchiseShell from '@/components/FranchiseShell';
import { Wallet } from 'lucide-react';

export default function FranchisePayoutsPage() {
  const router = useRouter();
  const [partner, setPartner] = useState<any>(null);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [summary, setSummary] = useState({ totalReleased: 0, totalInProcess: 0, totalSchools: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetch('/api/auth/me'), fetch('/api/franchise/payouts')])
      .then(async ([meRes, payRes]) => {
        if (meRes.status === 401 || payRes.status === 401) {
          router.push('/login');
          return;
        }
        const me = await meRes.json();
        const pay = await payRes.json();
        if (me.success) setPartner(me.partner);
        if (pay.success) {
          setPayouts(pay.payouts || []);
          setSummary(pay.summary || { totalReleased: 0, totalInProcess: 0, totalSchools: 0 });
        }
      })
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <FranchiseShell partner={partner}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black text-[#081530] tracking-tight">Payouts &amp; TDS Ledger</h1>
          <p className="text-xs font-medium text-slate-500 mt-0.5">
            Setup fee ₹50,000 + 18% GST collected digitally by SpaceAge Digital LLP · Net ₹49,000 disbursed after 2% TDS (Sec 393(1)).
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#081530] text-white rounded-2xl p-5 shadow-md">
            <div className="text-xs text-blue-200 font-medium">Net Payouts Released</div>
            <div className="text-2xl font-black mt-1">₹{summary.totalReleased.toLocaleString('en-IN')}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <div className="text-xs text-slate-500 font-medium">In Process (Awaiting NEFT/RTGS)</div>
            <div className="text-2xl font-black text-[#081530] mt-1">₹{summary.totalInProcess.toLocaleString('en-IN')}</div>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <div className="text-xs text-slate-500 font-medium">Total Schools in Pipeline</div>
            <div className="text-2xl font-black text-[#081530] mt-1">{summary.totalSchools}</div>
          </div>
        </div>

        {/* Ledger Table */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400">Loading payout ledger...</div>
          ) : payouts.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <Wallet size={30} className="mx-auto text-slate-300" />
              <p className="text-sm font-bold text-slate-700">No payouts recorded yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-5">School</th>
                    <th className="py-3.5 px-4">Base Fee</th>
                    <th className="py-3.5 px-4">2% TDS</th>
                    <th className="py-3.5 px-4">Net Payout</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-5 text-right">Reference</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payouts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/60">
                      <td className="py-4 px-5">
                        <div className="font-extrabold text-[#081530]">{p.schoolName}</div>
                        <div className="text-[11px] text-slate-400">{p.institutionName}</div>
                      </td>
                      <td className="py-4 px-4 font-semibold">₹{Number(p.setupFeeBase || 50000).toLocaleString('en-IN')}</td>
                      <td className="py-4 px-4 text-rose-600 font-semibold">-₹{Number(p.tdsAmount || 1000).toLocaleString('en-IN')}</td>
                      <td className="py-4 px-4 font-black text-[#081530]">₹{Number(p.netPayoutAmount || 49000).toLocaleString('en-IN')}</td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                            p.payoutStatus === 'RELEASED'
                              ? 'bg-[#081530] text-white'
                              : 'border border-slate-200 text-slate-700'
                          }`}
                        >
                          {p.payoutStatus.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-right font-mono text-slate-500">
                        {p.payoutReference || 'Pending'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </FranchiseShell>
  );
}
