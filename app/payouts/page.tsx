'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import FranchiseShell from '@/components/FranchiseShell';
import { Wallet, Landmark, CheckCircle2, Loader2 } from 'lucide-react';

export default function FranchisePayoutsPage() {
  const router = useRouter();
  const [partner, setPartner] = useState<any>(null);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [summary, setSummary] = useState({ totalReleased: 0, totalInProcess: 0, totalSchools: 0 });
  const [loading, setLoading] = useState(true);

  const [bankForm, setBankForm] = useState({
    accountHolderName: '',
    bankName: '',
    accountNumber: '',
    ifscCode: '',
    accountType: 'Current',
    panNumber: '',
    gstNumber: '',
  });
  const [savingBank, setSavingBank] = useState(false);
  const [bankSaved, setBankSaved] = useState(false);
  const [bankError, setBankError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetch('/api/auth/me'), fetch('/api/franchise/payouts'), fetch('/api/franchise/bank')])
      .then(async ([meRes, payRes, bankRes]) => {
        if (meRes.status === 401 || payRes.status === 401) {
          router.push('/login');
          return;
        }
        const me = await meRes.json();
        const pay = await payRes.json();
        const bank = await bankRes.json();

        if (me.success) setPartner(me.partner);
        if (pay.success) {
          setPayouts(pay.payouts || []);
          setSummary(pay.summary || { totalReleased: 0, totalInProcess: 0, totalSchools: 0 });
        }
        if (bank.success) {
          const b = bank.bankAccountDetails || {};
          setBankForm({
            accountHolderName: b.accountHolderName || '',
            bankName: b.bankName || '',
            accountNumber: b.accountNumber || '',
            ifscCode: b.ifscCode || '',
            accountType: b.accountType || 'Current',
            panNumber: bank.panNumber || '',
            gstNumber: bank.gstNumber || '',
          });
        }
      })
      .finally(() => setLoading(false));
  }, [router]);

  const handleSaveBank = async (e: React.FormEvent) => {
    e.preventDefault();
    setBankError(null);
    setBankSaved(false);
    setSavingBank(true);

    try {
      const res = await fetch('/api/franchise/bank', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bankForm),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setBankError(data.error || 'Failed to save bank details.');
      } else {
        setBankSaved(true);
        setTimeout(() => setBankSaved(false), 3000);
      }
    } catch {
      setBankError('Network error.');
    } finally {
      setSavingBank(false);
    }
  };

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

        {/* Bank Account Details Form for NEFT / RTGS Payouts */}
        <form onSubmit={handleSaveBank} className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#081530] text-white flex items-center justify-center">
                <Landmark size={17} />
              </div>
              <div>
                <h2 className="text-sm font-black text-[#081530]">Payout Bank Account Details</h2>
                <p className="text-[11px] text-slate-500">
                  SpaceAge Digital LLP transfers your ₹49,000 net commission via NEFT/RTGS to this account.
                </p>
              </div>
            </div>

            {bankSaved && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                <CheckCircle2 size={14} /> Saved
              </span>
            )}
          </div>

          {bankError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700">
              {bankError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
            <div>
              <label className="block font-bold text-[#081530] mb-1">Account Holder Name *</label>
              <input
                type="text"
                required
                value={bankForm.accountHolderName}
                onChange={(e) => setBankForm({ ...bankForm, accountHolderName: e.target.value })}
                placeholder="As per bank passbook"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold text-[#081530] mb-1">Bank Name *</label>
              <input
                type="text"
                required
                value={bankForm.bankName}
                onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                placeholder="e.g. HDFC Bank"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block font-bold text-[#081530] mb-1">Account Type</label>
              <select
                value={bankForm.accountType}
                onChange={(e) => setBankForm({ ...bankForm, accountType: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 outline-none focus:border-blue-500 bg-white"
              >
                <option value="Current">Current Account</option>
                <option value="Savings">Savings Account</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-[#081530] mb-1">Account Number *</label>
              <input
                type="text"
                required
                value={bankForm.accountNumber}
                onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
                placeholder="Enter bank account number"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 outline-none focus:border-blue-500 font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-[#081530] mb-1">IFSC Code *</label>
              <input
                type="text"
                required
                value={bankForm.ifscCode}
                onChange={(e) => setBankForm({ ...bankForm, ifscCode: e.target.value.toUpperCase() })}
                placeholder="e.g. HDFC0001234"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 outline-none focus:border-blue-500 font-mono uppercase"
              />
            </div>
            <div>
              <label className="block font-bold text-[#081530] mb-1">PAN / GSTIN (Optional)</label>
              <input
                type="text"
                value={bankForm.gstNumber || bankForm.panNumber}
                onChange={(e) => setBankForm({ ...bankForm, gstNumber: e.target.value.toUpperCase() })}
                placeholder="PAN or GSTIN"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 outline-none focus:border-blue-500 font-mono uppercase"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingBank}
              className="px-5 py-2.5 rounded-xl bg-[#73a4f7] hover:bg-[#5b8def] text-[#081530] font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer"
            >
              {savingBank && <Loader2 size={14} className="animate-spin" />}
              <span>Save Bank Details</span>
            </button>
          </div>
        </form>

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
