'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import FranchiseShell from '@/components/FranchiseShell';
import { Search, Lock } from 'lucide-react';

export default function FranchiseInstitutionsPage() {
  const router = useRouter();
  const [partner, setPartner] = useState<any>(null);
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [mouRequired, setMouRequired] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'ACTIVE' | 'PENDING'>('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch('/api/auth/me'),
      fetch(`/api/franchise/institutions?status=${filterStatus}`),
    ])
      .then(async ([meRes, instRes]) => {
        if (meRes.status === 401 || instRes.status === 401) {
          router.push('/login');
          return;
        }
        const meData = await meRes.json();
        const instData = await instRes.json();
        if (meData.success) setPartner(meData.partner);
        if (instRes.status === 403 && instData.mouRequired) {
          setMouRequired(true);
        } else if (instData.success) {
          setInstitutions(instData.institutions || []);
        }
      })
      .finally(() => setLoading(false));
  }, [filterStatus, router]);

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
      {mouRequired ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center max-w-lg mx-auto my-8 space-y-4 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-[#081530] text-white flex items-center justify-center mx-auto">
            <Lock size={24} />
          </div>
          <h2 className="text-xl font-black text-[#081530]">MOU-1 Signature Required</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Please complete the 4-step digital signing of your Franchise Partner Agreement (MOU-1) to unlock connected institutions and schools.
          </p>
          <Link
            href="/mou"
            className="inline-block px-6 py-3 rounded-xl bg-[#73a4f7] hover:bg-[#5b8def] text-[#081530] font-extrabold text-xs"
          >
            Review and Sign MOU-1
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Header (Read-only — MasterAdmin onboards institutions) */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-black text-[#081530] tracking-tight">
                <span className="lg:hidden">Institutions</span>
                <span className="hidden lg:inline">Connected institutions</span>
              </h1>
              <p className="hidden lg:block text-xs font-medium text-slate-500 mt-0.5">
                {filtered.length} institutions · {totalSchools} schools assigned by SpaceAge Digital LLP
              </p>
            </div>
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

          {/* Mobile Cards */}
          <div className="lg:hidden space-y-2.5">
            {loading ? (
              <div className="bg-white rounded-2xl p-8 text-center text-xs text-slate-400">Loading...</div>
            ) : filtered.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center text-xs text-slate-400">
                No institutions assigned to your franchise yet.
              </div>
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

          {/* Desktop Table */}
          <div className="hidden lg:block bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            {loading ? (
              <div className="p-10 text-center text-xs text-slate-400">Loading institutions...</div>
            ) : filtered.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-400">
                No institutions assigned to your franchise yet. MasterAdmin onboards trusts and schools under your network.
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
                              <div className="h-full rounded-full bg-[#73a4f7]" style={{ width: `${pct}%` }} />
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
      )}
    </FranchiseShell>
  );
}
