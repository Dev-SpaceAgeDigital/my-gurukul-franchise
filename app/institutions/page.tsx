'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import FranchiseShell from '@/components/FranchiseShell';
import { Plus, Search, X, Loader2 } from 'lucide-react';

export default function FranchiseInstitutionsPage() {
  const router = useRouter();
  const [partner, setPartner] = useState<any>(null);
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'ACTIVE' | 'PENDING'>('ALL');
  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    city: '',
    state: '',
    trusteeName: '',
    trusteePhone: '',
    trusteeEmail: '',
    schoolName: '',
    studentStrength: '',
    udiseNo: '',
    establishYear: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [meRes, instRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch(`/api/franchise/institutions?status=${filterStatus}`),
      ]);
      if (meRes.status === 401 || instRes.status === 401) {
        router.push('/login');
        return;
      }
      const meData = await meRes.json();
      const instData = await instRes.json();
      if (meData.success) setPartner(meData.partner);
      if (instData.success) setInstitutions(instData.institutions || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterStatus]);

  const handleAddInstitution = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/franchise/institutions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to add institution.');
      } else {
        setIsAddOpen(false);
        setForm({
          name: '',
          city: '',
          state: '',
          trusteeName: '',
          trusteePhone: '',
          trusteeEmail: '',
          schoolName: '',
          studentStrength: '',
          udiseNo: '',
          establishYear: '',
        });
        await loadData();
      }
    } catch {
      setError('Network error.');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = institutions.filter((inst) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      inst.name.toLowerCase().includes(q) ||
      inst.city.toLowerCase().includes(q) ||
      inst.trusteeName.toLowerCase().includes(q)
    );
  });

  const totalSchools = filtered.reduce((acc, i) => acc + Number(i.schoolCount || 0), 0);
  const getInitials = (name: string) =>
    name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || 'IN';

  return (
    <FranchiseShell partner={partner} searchQuery={search} onSearchChange={setSearch}>
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black text-[#081530] tracking-tight">
              <span className="lg:hidden">Institutions</span>
              <span className="hidden lg:inline">Connected institutions</span>
            </h1>
            <p className="hidden lg:block text-xs font-medium text-slate-500 mt-0.5">
              {filtered.length} institutions · {totalSchools} schools
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#73a4f7] hover:bg-[#5b8def] text-[#081530] font-extrabold text-xs shadow-xs cursor-pointer"
          >
            <Plus size={15} />
            <span className="hidden sm:inline">Add institution</span>
          </button>
        </div>

        {/* Filter Pills + Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {(['ALL', 'ACTIVE', 'PENDING'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilterStatus(st)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  filterStatus === st
                    ? 'bg-[#081530] text-white border-[#081530]'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {st === 'ALL' ? 'All' : st === 'ACTIVE' ? 'Active' : 'Pending'}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search size={14} className="lg:hidden absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by city or trustee"
              className="w-full rounded-xl border border-slate-200 bg-white pl-8 lg:pl-4 pr-4 py-2 text-xs font-medium outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Mobile Cards (Page 12) */}
        <div className="lg:hidden space-y-2.5">
          {loading ? (
            <div className="bg-white rounded-2xl p-8 text-center text-xs text-slate-400">Loading...</div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center text-xs text-slate-400">No institutions found.</div>
          ) : (
            filtered.map((inst) => (
              <Link
                key={inst.id}
                href={`/institutions/${inst.id}`}
                className="flex items-center justify-between bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#081530] text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {getInitials(inst.name)}
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-[#081530]">{inst.name}</div>
                    <div className="text-xs text-slate-500">
                      {inst.city} · {inst.schoolCount} schools
                    </div>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                    inst.status === 'ACTIVE'
                      ? 'bg-[#081530] text-white'
                      : 'bg-[#fef3c7] text-[#92400e]'
                  }`}
                >
                  {inst.status === 'ACTIVE' ? 'Active' : 'Pending'}
                </span>
              </Link>
            ))
          )}
        </div>

        {/* Desktop Table (Page 3) */}
        <div className="hidden lg:block bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400">Loading institutions...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">
              No institutions added yet. Click &quot;+ Add institution&quot; to begin.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-5">Institution</th>
                  <th className="py-3.5 px-4">City</th>
                  <th className="py-3.5 px-4">Trustee</th>
                  <th className="py-3.5 px-4">Schools</th>
                  <th className="py-3.5 px-4">Student Strength</th>
                  <th className="py-3.5 px-4">MOU-2 Signed</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((inst) => {
                  const pct = inst.schoolCount > 0 ? Math.round((inst.mou2SignedCount / inst.schoolCount) * 100) : 0;
                  return (
                    <tr key={inst.id} className="hover:bg-slate-50/70">
                      <td className="py-4 px-5 font-extrabold text-[#081530]">{inst.name}</td>
                      <td className="py-4 px-4 text-slate-600 font-medium">{inst.city}</td>
                      <td className="py-4 px-4 text-slate-600 font-medium">{inst.trusteeName}</td>
                      <td className="py-4 px-4 font-bold text-[#081530]">{inst.schoolCount}</td>
                      <td className="py-4 px-4 font-bold text-[#081530]">
                        {Number(inst.studentStrength || 0).toLocaleString('en-IN')}
                      </td>
                      <td className="py-4 px-4">
                        <div className="w-24 space-y-1">
                          <div className="text-[11px] font-bold text-slate-700">
                            {inst.mou2SignedCount}/{inst.schoolCount}
                          </div>
                          <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                pct === 100 ? 'bg-[#73a4f7]' : pct > 0 ? 'bg-[#73a4f7]' : 'bg-slate-200'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                            inst.status === 'ACTIVE'
                              ? 'bg-[#081530] text-white'
                              : 'bg-[#fef3c7] text-[#92400e]'
                          }`}
                        >
                          {inst.status === 'ACTIVE' ? 'Active' : 'Pending'}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-right">
                        <Link
                          href={`/institutions/${inst.id}`}
                          className="font-extrabold text-[#081530] hover:text-blue-600"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add Institution Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setIsAddOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
            >
              <X size={16} />
            </button>

            <form onSubmit={handleAddInstitution} className="space-y-4 text-xs">
              <div>
                <h2 className="text-lg font-black text-[#081530]">Add Institution / Trust</h2>
                <p className="text-slate-500">Onboard a new educational trust and its first school.</p>
              </div>

              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-rose-700 font-semibold">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-[#081530] mb-1">Trust / Institution Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Sunrise Education Trust"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#081530] mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="Vadodara"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#081530] mb-1">State</label>
                  <input
                    type="text"
                    value={form.state}
                    onChange={(e) => setForm({ ...form, state: e.target.value })}
                    placeholder="Gujarat"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#081530] mb-1">Trustee / President Name *</label>
                  <input
                    type="text"
                    required
                    value={form.trusteeName}
                    onChange={(e) => setForm({ ...form, trusteeName: e.target.value })}
                    placeholder="Mr. R. Shah"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#081530] mb-1">Trustee Mobile</label>
                  <input
                    type="tel"
                    value={form.trusteePhone}
                    onChange={(e) => setForm({ ...form, trusteePhone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 outline-none focus:border-blue-500"
                  />
                </div>
                <div className="sm:col-span-2 pt-2 border-t border-slate-100">
                  <p className="font-extrabold text-blue-600 uppercase text-[10px] mb-2">First School Under This Trust</p>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-[#081530] mb-1">School Name</label>
                  <input
                    type="text"
                    value={form.schoolName}
                    onChange={(e) => setForm({ ...form, schoolName: e.target.value })}
                    placeholder="e.g. Sunrise Primary School"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#081530] mb-1">Total Student Strength</label>
                  <input
                    type="number"
                    value={form.studentStrength}
                    onChange={(e) => setForm({ ...form, studentStrength: e.target.value })}
                    placeholder="420"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#081530] mb-1">UDISE Code</label>
                  <input
                    type="text"
                    value={form.udiseNo}
                    onChange={(e) => setForm({ ...form, udiseNo: e.target.value })}
                    placeholder="Optional"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-[#081530] text-white font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  {submitting && <Loader2 size={14} className="animate-spin" />}
                  <span>Save Institution</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </FranchiseShell>
  );
}
