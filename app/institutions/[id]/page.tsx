'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import FranchiseShell from '@/components/FranchiseShell';
import { Plus, Copy, Check, ArrowLeft, X, Loader2 } from 'lucide-react';

export default function InstitutionDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const institutionId = params?.id;

  const [partner, setPartner] = useState<any>(null);
  const [institution, setInstitution] = useState<any>(null);
  const [schools, setSchools] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [mobileTab, setMobileTab] = useState<'schools' | 'milestones' | 'info'>('schools');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [isAddSchoolOpen, setIsAddSchoolOpen] = useState(false);
  const [schoolForm, setSchoolForm] = useState({ schoolName: '', studentStrength: '', udiseNo: '' });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    if (!institutionId) return;
    setLoading(true);
    try {
      const [meRes, instRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch(`/api/franchise/institutions/${institutionId}`),
      ]);
      if (meRes.status === 401 || instRes.status === 401) {
        router.push('/login');
        return;
      }
      const meData = await meRes.json();
      const instData = await instRes.json();
      if (meData.success) setPartner(meData.partner);
      if (instData.success) {
        setInstitution(instData.institution);
        setSchools(instData.schools || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [institutionId]);

  const handleAddSchool = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`/api/franchise/institutions/${institutionId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(schoolForm),
      });
      if (res.ok) {
        setIsAddSchoolOpen(false);
        setSchoolForm({ schoolName: '', studentStrength: '', udiseNo: '' });
        await loadData();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const copyMou2Link = async (school: any) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://franchise.my-gurukul.org';
    const url = `${origin}/mou-2/sign/${school.mou2Token}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(school.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const totalStudents = schools.reduce((a, s) => a + Number(s.studentStrength || 0), 0);
  const mou2Signed = schools.filter((s) => s.mou2Status === 'SIGNED').length;
  const initials = (institution?.name || 'IN').split(/\s+/).slice(0, 2).map((w: string) => w[0]?.toUpperCase()).join('');

  return (
    <FranchiseShell partner={partner}>
      {loading ? (
        <div className="py-16 text-center text-xs text-slate-400">Loading institution...</div>
      ) : !institution ? (
        <div className="py-16 text-center text-xs text-slate-500">Institution not found.</div>
      ) : (
        <div className="space-y-6">
          {/* ─── MOBILE VIEW (Page 13) ─── */}
          <div className="lg:hidden space-y-4">
            <div className="flex items-center justify-between">
              <Link
                href="/institutions"
                className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[#081530]"
              >
                <ArrowLeft size={16} />
              </Link>
              <span className="text-sm font-black text-[#081530]">Institution</span>
              <button
                type="button"
                onClick={() => setIsAddSchoolOpen(true)}
                className="w-9 h-9 rounded-full bg-[#73a4f7] flex items-center justify-center text-[#081530]"
              >
                <Plus size={16} />
              </button>
            </div>

            <div className="bg-[#081530] text-white rounded-3xl p-5 space-y-4 shadow-lg">
              <div className="flex items-center justify-between">
                <div className="w-11 h-11 rounded-2xl bg-[#73a4f7] text-[#081530] font-black text-sm flex items-center justify-center">
                  {initials}
                </div>
                <span className="px-3 py-1 rounded-full bg-amber-300 text-[#081530] text-[11px] font-extrabold">
                  {institution.status === 'ACTIVE' ? 'Active' : 'Pending'}
                </span>
              </div>
              <div>
                <h1 className="text-lg font-black">{institution.name}</h1>
                <p className="text-xs text-slate-300">
                  {institution.city} · Trustee {institution.trusteeName}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                <span><strong>{schools.length}</strong> schools</span>
                <span><strong>{totalStudents.toLocaleString('en-IN')}</strong> students</span>
                <span><strong>{mou2Signed}/{schools.length}</strong> MOU-2</span>
              </div>
            </div>

            {/* Segment Tabs */}
            <div className="grid grid-cols-3 bg-white rounded-2xl p-1 border border-slate-200/80 text-xs font-bold">
              {(['schools', 'milestones', 'info'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setMobileTab(t)}
                  className={`py-2 rounded-xl capitalize cursor-pointer ${
                    mobileTab === t ? 'bg-[#f4f7fc] text-[#081530] shadow-xs' : 'text-slate-500'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {mobileTab !== 'info' ? (
              <div className="space-y-3">
                {schools.map((s) => (
                  <div key={s.id} className="bg-white rounded-2xl p-4 border border-slate-200/80 space-y-3 shadow-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-extrabold text-[#081530]">{s.schoolName}</div>
                        <div className="text-xs text-slate-500">{s.studentStrength} students</div>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                          s.payoutStatus === 'RELEASED'
                            ? 'bg-[#081530] text-white'
                            : 'border border-slate-200 text-slate-700'
                        }`}
                      >
                        {s.payoutStatus.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${s.profileVerified ? 'bg-[#73a4f7] text-[#081530]' : 'bg-amber-100 text-amber-800'}`}>
                        Profile
                      </span>
                      <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${s.dataUploaded ? 'bg-[#73a4f7] text-[#081530]' : 'bg-amber-100 text-amber-800'}`}>
                        Data
                      </span>
                      <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${s.mou2Status === 'SIGNED' ? 'bg-[#73a4f7] text-[#081530]' : 'bg-amber-100 text-amber-800'}`}>
                        MOU-2
                      </span>
                      {s.mou2Status !== 'SIGNED' && s.mou2Token && (
                        <button
                          type="button"
                          onClick={() => copyMou2Link(s)}
                          className="ml-auto text-[11px] font-bold text-blue-600 inline-flex items-center gap-1"
                        >
                          {copiedId === s.id ? <Check size={12} /> : <Copy size={12} />}
                          <span>{copiedId === s.id ? 'Copied link' : 'Copy MOU-2 Link'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-4 border border-slate-200/80 text-xs space-y-2">
                <div><strong>Trustee:</strong> {institution.trusteeName}</div>
                <div><strong>Phone:</strong> {institution.trusteePhone || '—'}</div>
                <div><strong>City:</strong> {institution.city}</div>
              </div>
            )}
          </div>

          {/* ─── DESKTOP VIEW (Page 4) ─── */}
          <div className="hidden lg:block space-y-6">
            <div className="text-xs font-medium text-slate-400">
              <Link href="/institutions" className="hover:text-[#081530]">Institutions</Link> /{' '}
              <span className="text-[#081530] font-bold">{institution.name}</span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-black text-[#081530] tracking-tight">{institution.name}</h1>
                  <span className={`px-3 py-0.5 rounded-full text-[11px] font-bold ${institution.status === 'ACTIVE' ? 'bg-[#081530] text-white' : 'bg-amber-100 text-amber-800'}`}>
                    {institution.status === 'ACTIVE' ? 'Active' : 'Pending'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {[institution.city, institution.state].filter(Boolean).join(', ')} · Connected since{' '}
                  {new Date(institution.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddSchoolOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#73a4f7] hover:bg-[#5b8def] text-[#081530] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus size={14} /> Add school
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2.5 rounded-xl bg-[#081530] text-white font-bold text-xs cursor-pointer"
                >
                  Download MOU-2 copies
                </button>
              </div>
            </div>

            {/* 4 Summary Cards */}
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
                <div className="text-xs font-medium text-slate-500">Trustee</div>
                <div className="text-lg font-black text-[#081530] mt-1">{institution.trusteeName}</div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
                <div className="text-xs font-medium text-slate-500">Connected schools</div>
                <div className="text-2xl font-black text-[#081530] mt-1">{schools.length}</div>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
                <div className="text-xs font-medium text-slate-500">Total student strength</div>
                <div className="text-2xl font-black text-[#081530] mt-1">{totalStudents.toLocaleString('en-IN')}</div>
              </div>
              <div className="bg-[#081530] text-white rounded-2xl p-5 shadow-md">
                <div className="text-xs font-medium text-blue-200">MOU-2 signed</div>
                <div className="text-2xl font-black mt-1">
                  {mou2Signed} / {schools.length}
                </div>
              </div>
            </div>

            {/* Connected Schools & Payout Milestones Table */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100">
                <h2 className="text-sm font-black text-[#081530]">Connected schools and payout milestones</h2>
              </div>

              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-6">School</th>
                    <th className="py-3.5 px-4">Student Strength</th>
                    <th className="py-3.5 px-4">Profile Verified</th>
                    <th className="py-3.5 px-4">Data Uploaded (250+)</th>
                    <th className="py-3.5 px-4">MOU-2 Signed</th>
                    <th className="py-3.5 px-6">Payout</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {schools.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-slate-400">
                        No schools added under this trust yet.
                      </td>
                    </tr>
                  ) : (
                    schools.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50/70">
                        <td className="py-4 px-6 font-extrabold text-[#081530]">{s.schoolName}</td>
                        <td className="py-4 px-4 font-medium text-slate-700">{s.studentStrength}</td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${s.profileVerified ? 'bg-[#081530] text-white' : 'bg-[#fef3c7] text-[#92400e]'}`}>
                            {s.profileVerified ? 'Done' : 'Pending'}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${s.dataUploaded ? 'bg-[#081530] text-white' : 'bg-[#fef3c7] text-[#92400e]'}`}>
                            {s.dataUploaded ? 'Done' : 'Pending'}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${s.mou2Status === 'SIGNED' ? 'bg-[#081530] text-white' : 'bg-[#fef3c7] text-[#92400e]'}`}>
                              {s.mou2Status === 'SIGNED' ? 'Done' : 'Pending'}
                            </span>
                            {s.mou2Status !== 'SIGNED' && s.mou2Token && (
                              <button
                                type="button"
                                onClick={() => copyMou2Link(s)}
                                className="text-[11px] font-bold text-blue-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                              >
                                {copiedId === s.id ? <Check size={12} /> : <Copy size={12} />}
                                <span>{copiedId === s.id ? 'Copied' : 'Sign Link'}</span>
                              </button>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <span
                            className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                              s.payoutStatus === 'RELEASED'
                                ? 'bg-[#081530] text-white'
                                : 'border border-slate-200 text-slate-700'
                            }`}
                          >
                            {s.payoutStatus.replace('_', ' ')}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <p className="text-xs text-slate-500">
              Student names, contacts and records are not visible to franchise partners (MOU-1, Section 7.1).
            </p>
          </div>
        </div>
      )}

      {/* Add School Modal */}
      {isAddSchoolOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setIsAddSchoolOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
            >
              <X size={15} />
            </button>

            <form onSubmit={handleAddSchool} className="space-y-4 text-xs">
              <h2 className="text-lg font-black text-[#081530]">Add School to {institution?.name}</h2>
              <div>
                <label className="block font-bold text-[#081530] mb-1">School Name *</label>
                <input
                  type="text"
                  required
                  value={schoolForm.schoolName}
                  onChange={(e) => setSchoolForm({ ...schoolForm, schoolName: e.target.value })}
                  placeholder="e.g. Sunrise High School"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block font-bold text-[#081530] mb-1">Student Strength *</label>
                <input
                  type="number"
                  required
                  value={schoolForm.studentStrength}
                  onChange={(e) => setSchoolForm({ ...schoolForm, studentStrength: e.target.value })}
                  placeholder="510"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block font-bold text-[#081530] mb-1">UDISE Code</label>
                <input
                  type="text"
                  value={schoolForm.udiseNo}
                  onChange={(e) => setSchoolForm({ ...schoolForm, udiseNo: e.target.value })}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 outline-none focus:border-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddSchoolOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 font-bold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-[#081530] text-white font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {submitting && <Loader2 size={14} className="animate-spin" />}
                  <span>Add School</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </FranchiseShell>
  );
}
