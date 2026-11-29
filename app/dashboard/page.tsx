'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import FranchiseShell from '@/components/FranchiseShell';
import {
  Building2,
  GraduationCap,
  FileText,
  Wallet,
  Plus,
  Bell,
  ChevronRight,
} from 'lucide-react';

export default function FranchiseDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/franchise/dashboard')
      .then((r) => {
        if (r.status === 401) {
          router.push('/login');
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d?.success) setData(d);
      })
      .finally(() => setLoading(false));
  }, [router]);

  const partner = data?.partner;
  const stats = data?.stats || {};
  const recentInstitutions = (data?.recentInstitutions || []).filter((inst: any) =>
    !search.trim() ? true : inst.name.toLowerCase().includes(search.toLowerCase()) || inst.city.toLowerCase().includes(search.toLowerCase())
  );

  const totalSchools = stats.connectedSchools || 0;
  const profileVerified = stats.profileVerifiedCount || 0;
  const dataUploaded = stats.dataUploadedCount || 0;
  const mou2Signed = stats.mou2SignedCount || 0;
  const progressPct = totalSchools > 0 ? Math.round((mou2Signed / totalSchools) * 100) : 0;

  const formatMoney = (amt: number) => {
    if (amt >= 100000) return `₹${(amt / 100000).toFixed(1)}L`;
    return `₹${amt.toLocaleString('en-IN')}`;
  };

  const getInitials = (name: string) =>
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('') || 'IN';

  return (
    <FranchiseShell partner={partner} searchQuery={search} onSearchChange={setSearch}>
      {loading ? (
        <div className="py-16 text-center text-xs font-semibold text-slate-400">Loading your network...</div>
      ) : (
        <div className="space-y-6">
          {/* ─── MOBILE VIEW (Matches Page 10) ─── */}
          <div className="lg:hidden space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-500">Good morning</p>
                <h1 className="text-xl font-black text-[#081530] tracking-tight">
                  {partner?.name || 'Franchise Partner'}
                </h1>
              </div>
              <Link
                href="/mou"
                className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-[#081530] shadow-xs"
              >
                <Bell size={18} />
              </Link>
            </div>

            {/* Navy Circular Progress Card */}
            <div className="bg-[#081530] text-white rounded-3xl p-5 flex items-center gap-4 shadow-lg">
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-white/15"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="text-[#73a4f7]"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeDasharray={`${progressPct}, 100`}
                    strokeLinecap="round"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <span className="absolute text-xs font-black">{progressPct}%</span>
              </div>
              <div>
                <h2 className="text-base font-extrabold">Onboarding progress</h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  {mou2Signed} of {totalSchools} schools fully onboarded
                </p>
              </div>
            </div>

            {/* 4 Quick Icon Tiles */}
            <div className="grid grid-cols-4 gap-2.5 text-center">
              {[
                { label: 'Trusts', href: '/institutions', icon: Building2 },
                { label: 'MOU', href: '/mou', icon: FileText },
                { label: 'Payouts', href: '/payouts', icon: Wallet },
                { label: 'Schools', href: '/schools', icon: GraduationCap },
              ].map((tile) => {
                const Icon = tile.icon;
                return (
                  <Link
                    key={tile.label}
                    href={tile.href}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex items-center justify-center text-[#081530]">
                      <Icon size={20} />
                    </div>
                    <span className="text-[11px] font-bold text-slate-700">{tile.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Sign MOU-1 Prompt Card */}
            <Link
              href="/mou"
              className="flex items-center justify-between bg-[#e8f0fe] border border-blue-200/80 rounded-2xl p-4"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#081530] text-white flex items-center justify-center shrink-0">
                  <FileText size={18} />
                </div>
                <div>
                  <div className="text-sm font-black text-[#081530]">
                    {partner?.mou1Status === 'SIGNED' ? 'MOU-1 Signed & Active' : 'Sign MOU-1'}
                  </div>
                  <div className="text-xs text-slate-600">
                    {partner?.mou1Status === 'SIGNED' ? 'View executed digital agreement' : '4 steps · takes 5 minutes'}
                  </div>
                </div>
              </div>
              <ChevronRight size={18} className="text-slate-500" />
            </Link>

            {/* Recent Institutions */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black text-[#081530]">Recent institutions</h3>
                <Link href="/institutions" className="text-xs font-bold text-slate-500">
                  See all
                </Link>
              </div>
              <div className="space-y-2.5">
                {recentInstitutions.length === 0 ? (
                  <div className="bg-white rounded-2xl p-5 text-center text-xs text-slate-400 border border-slate-200/80">
                    No institutions assigned yet. MasterAdmin will onboard trusts under your network.
                  </div>
                ) : (
                  recentInstitutions.map((inst: any) => (
                    <Link
                      key={inst.id}
                      href={`/institutions/${inst.id}`}
                      className="flex items-center justify-between bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#081530] text-white font-bold text-xs flex items-center justify-center">
                          {getInitials(inst.name)}
                        </div>
                        <div>
                          <div className="text-xs font-extrabold text-[#081530]">{inst.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {inst.city} · {inst.schoolCount} schools
                          </div>
                        </div>
                      </div>
                      <ChevronRight size={16} className="text-slate-400" />
                    </Link>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* ─── DESKTOP VIEW (Matches Page 2) ─── */}
          <div className="hidden lg:block space-y-6">
            <div>
              <h1 className="text-2xl font-black text-[#081530] tracking-tight">
                Welcome back, {partner?.name || 'Franchise Partner'}
              </h1>
              <p className="text-xs font-medium text-slate-500 mt-1">
                Your network at a glance · {partner?.franchiseCode}
              </p>
            </div>

            {/* MOU-1 Banner */}
            <div className="bg-[#081530] text-white rounded-2xl px-6 py-5 flex items-center justify-between gap-4 shadow-md">
              <div>
                <h2 className="text-base font-extrabold tracking-tight">
                  {partner?.mou1Status === 'SIGNED'
                    ? 'Franchise Partner Agreement (MOU-1) Executed'
                    : 'Sign your Franchise Partner Agreement (MOU-1)'}
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  {partner?.mou1Status === 'SIGNED'
                    ? `Signed digitally (${partner.mou1AgreementNumber}). Onboarding & payouts are active.`
                    : 'A 4-step digital signing activates onboarding and payouts.'}
                </p>
              </div>
              <Link
                href="/mou"
                className="px-5 py-2.5 rounded-xl bg-[#73a4f7] hover:bg-[#5b8def] text-[#081530] font-extrabold text-xs shrink-0 transition-colors"
              >
                {partner?.mou1Status === 'SIGNED' ? 'View signed MOU' : 'Review and sign'}
              </Link>
            </div>

            {/* 4 KPI Stat Cards */}
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-[#081530] text-white flex items-center justify-center">
                    <Building2 size={17} />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full border border-slate-200 text-[10px] font-bold text-slate-600">
                    Active
                  </span>
                </div>
                <div>
                  <div className="text-2xl font-black text-[#081530]">{stats.connectedInstitutions || 0}</div>
                  <div className="text-xs font-medium text-slate-500 mt-0.5">Connected institutions</div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-[#081530] text-white flex items-center justify-center">
                    <GraduationCap size={17} />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full border border-slate-200 text-[10px] font-bold text-slate-600">
                    Network
                  </span>
                </div>
                <div>
                  <div className="text-2xl font-black text-[#081530]">{totalSchools}</div>
                  <div className="text-xs font-medium text-slate-500 mt-0.5">Connected schools</div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-[#081530] text-white flex items-center justify-center">
                    <FileText size={17} />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full border border-slate-200 text-[10px] font-bold text-slate-600">
                    Action
                  </span>
                </div>
                <div>
                  <div className="text-2xl font-black text-[#081530]">{stats.mou2PendingCount || 0}</div>
                  <div className="text-xs font-medium text-slate-500 mt-0.5">MOU-2 awaiting signature</div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-[#081530] text-white flex items-center justify-center">
                    <Wallet size={17} />
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full border border-slate-200 text-[10px] font-bold text-slate-600">
                    Net TDS
                  </span>
                </div>
                <div>
                  <div className="text-2xl font-black text-[#081530]">{formatMoney(stats.netPayoutsReleased || 0)}</div>
                  <div className="text-xs font-medium text-slate-500 mt-0.5">Net payouts released</div>
                </div>
              </div>
            </div>

            {/* Bottom 2-Column Grid */}
            <div className="grid grid-cols-12 gap-5">
              {/* Onboarding Pipeline */}
              <div className="col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-5">
                <h3 className="text-sm font-black text-[#081530]">Onboarding pipeline</h3>

                {[
                  { label: 'School profile verified', count: profileVerified },
                  { label: 'Student and alumni data uploaded', count: dataUploaded },
                  { label: 'MOU-2 digitally signed', count: mou2Signed },
                ].map((row) => {
                  const pct = totalSchools > 0 ? Math.round((row.count / totalSchools) * 100) : 0;
                  return (
                    <div key={row.label} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#081530]">{row.label}</span>
                        <span className="font-semibold text-slate-500">
                          {row.count} / {totalSchools}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full rounded-full bg-[#73a4f7] transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Recent Institutions */}
              <div className="col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-[#081530]">Recent institutions</h3>
                  <Link href="/institutions" className="text-xs font-bold text-blue-600 hover:underline">
                    View all
                  </Link>
                </div>

                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                      <th className="pb-2.5">Institution</th>
                      <th className="pb-2.5">Schools</th>
                      <th className="pb-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentInstitutions.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="py-8 text-center text-slate-400">
                          No institutions onboarded yet.
                        </td>
                      </tr>
                    ) : (
                      recentInstitutions.map((inst: any) => (
                        <tr
                          key={inst.id}
                          onClick={() => router.push(`/institutions/${inst.id}`)}
                          className="hover:bg-slate-50/70 cursor-pointer"
                        >
                          <td className="py-3">
                            <div className="font-bold text-[#081530]">{inst.name}</div>
                            <div className="text-[11px] text-slate-500">{inst.city}</div>
                          </td>
                          <td className="py-3 font-bold text-slate-700">{inst.schoolCount}</td>
                          <td className="py-3 text-right">
                            <span
                              className={`inline-block px-3 py-0.5 rounded-full text-[11px] font-bold ${
                                inst.status === 'ACTIVE'
                                  ? 'bg-[#081530] text-white'
                                  : 'bg-[#fef3c7] text-[#92400e]'
                              }`}
                            >
                              {inst.status === 'ACTIVE' ? 'Active' : 'Pending'}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </FranchiseShell>
  );
}

