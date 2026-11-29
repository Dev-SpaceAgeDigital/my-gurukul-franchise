'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { CheckCircle2, ShieldCheck, Loader2 } from 'lucide-react';

export default function PublicSchoolMou2SignPage() {
  const params = useParams<{ token: string }>();
  const token = params?.token;

  const [school, setSchool] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [signerName, setSignerName] = useState('');
  const [signerRole, setSignerRole] = useState('Trustee / Principal');
  const [signatureData, setSignatureData] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [signedSuccess, setSignedSuccess] = useState(false);

  useEffect(() => {
    if (!token) return;
    fetch(`/api/public/mou2/${token}`)
      .then((r) => r.json())
      .then((d) => {
        if (!d.success) {
          setError(d.error || 'Invalid MOU-2 link.');
        } else {
          setSchool(d.school);
          setSignerName(d.school.trusteeName || '');
          setSignatureData(d.school.trusteeName || '');
          if (d.school.mou2Status === 'SIGNED') setSignedSuccess(true);
        }
      })
      .catch(() => setError('Failed to load MOU-2 document.'))
      .finally(() => setLoading(false));
  }, [token]);

  const handleSign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) {
      setError('Please agree to the terms of MOU-2.');
      return;
    }
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch(`/api/public/mou2/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ signerName, signerRole, signatureData }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to sign MOU-2.');
      } else {
        setSchool(data.school);
        setSignedSuccess(true);
      }
    } catch {
      setError('Network error.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f4f7fc] flex items-center justify-center text-xs font-semibold text-slate-500">
        Loading School &amp; Trust Service Agreement (MOU-2)...
      </div>
    );
  }

  if (error && !school) {
    return (
      <div className="min-h-screen bg-[#f4f7fc] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-lg border border-slate-200 space-y-2">
          <h1 className="text-lg font-black text-[#081530]">Invalid Signing Link</h1>
          <p className="text-xs text-slate-500">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f7fc] py-8 px-4">
      <div className="max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-10 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="bg-[#081530] px-3 py-1.5 rounded-xl">
            <img src="/my-gurukul.png" alt="My Gurukul" className="h-7 w-auto object-contain brightness-110" />
          </div>
          <div className="text-right">
            <div className="text-xs font-black text-[#081530]">MOU-2 · School Service Agreement</div>
            <div className="text-[11px] text-slate-400">{school?.mou2AgreementNumber}</div>
          </div>
        </div>

        <div className="bg-[#081530] text-white rounded-2xl p-6 space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-widest text-blue-300">PART 2 | MOU-2</p>
          <h1 className="text-2xl font-black">School &amp; Trust Service Agreement</h1>
          <p className="text-xs text-slate-300">
            Between SpaceAge Digital LLP (My Gurukul) and {school?.schoolName} ({school?.institutionName})
          </p>
        </div>

        <div className="space-y-4 text-xs leading-relaxed text-slate-700">
          <div>
            <h3 className="font-extrabold text-[#081530] uppercase">1. Services Provided by My Gurukul</h3>
            <p className="mt-1">
              SpaceAge Digital LLP provides {school?.schoolName} an official cloud portal including Alumni Directory, Batchmate WhatsApp Referrals, Student Sponsorship &amp; Donation Hub, and Subadmin Verification Tools.
            </p>
          </div>
          <div>
            <h3 className="font-extrabold text-[#081530] uppercase">2. 100% School Data Ownership (DPDP Act 2023)</h3>
            <p className="mt-1">
              {school?.institutionName} / {school?.schoolName} is the Sole Data Owner (Data Fiduciary). SpaceAge Digital LLP never sells, rents, or shares student or alumni data with advertisers or third parties.
            </p>
          </div>
          <div>
            <h3 className="font-extrabold text-[#081530] uppercase">3. Charges, 18% GST &amp; Digital Payments</h3>
            <p className="mt-1">
              Setup Fee: ₹50,000 + 18% GST (₹59,000 total). Annual Maintenance Charge (AMC): ₹5,000 + 18% GST (₹5,900/year). All payments are 100% digital directly to SpaceAge Digital LLP (SAC 998315). No cash is accepted.
            </p>
          </div>
        </div>

        {signedSuccess ? (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-5 flex items-start gap-3">
            <CheckCircle2 size={22} className="text-emerald-600 shrink-0" />
            <div className="text-xs space-y-1">
              <div className="font-extrabold text-emerald-900">MOU-2 Digitally Executed!</div>
              <div className="text-emerald-700">
                Signed by <strong>{school?.mou2SignerName || signerName}</strong> ({school?.mou2SignerRole || signerRole}). MasterAdmin and your Franchise Partner have been updated.
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSign} className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-4 text-xs">
            <div className="flex items-center gap-2 font-extrabold text-[#081530]">
              <ShieldCheck size={16} className="text-blue-600" />
              <span>Authorized Institutional Digital Signature</span>
            </div>

            {error && <div className="text-rose-600 font-semibold">{error}</div>}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold mb-1">Trustee / Principal Full Name *</label>
                <input
                  type="text"
                  required
                  value={signerName}
                  onChange={(e) => setSignerName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Official Designation *</label>
                <input
                  type="text"
                  required
                  value={signerRole}
                  onChange={(e) => setSignerRole(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold mb-1">Type Authorized Digital Signature *</label>
              <input
                type="text"
                required
                value={signatureData}
                onChange={(e) => setSignatureData(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-serif italic text-lg text-[#081530] outline-none"
              />
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
              <span>I confirm I am authorized to sign MOU-2 on behalf of {school?.schoolName}.</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-[#081530] hover:bg-blue-800 text-white font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting && <Loader2 size={15} className="animate-spin" />}
              <span>Digitally Sign School Agreement (MOU-2)</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

