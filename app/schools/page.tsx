'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import FranchiseShell from '@/components/FranchiseShell';
import { Copy, Check, GraduationCap, Lock } from 'lucide-react';

export default function FranchiseSchoolsPage() {
  const router = useRouter();
  const [partner, setPartner] = useState<any>(null);
  const [schools, setSchools] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [mouRequired, setMouRequired] = useState(false);
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetch('/api/auth/me'), fetch('/api/franchise/schools')])
      .then(async ([meRes, scRes]) => {
        if (meRes.status === 401 || scRes.status === 401) {
          router.push('/login');
          return;
        }
        const me = await meRes.json();
        const sc = await scRes.json();
        if (me.success) setPartner(me.partner);
        if (scRes.status === 403 && sc.mouRequired) {
          setMouRequired(true);
        } else if (sc.success) {
          setSchools(sc.schools || []);
        }
      })
      .finally(() => setLoading(false));
  }, [router]);

  const copyMou2Link = async (school: any) => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://franchise.my-gurukul.org';
    await navigator.clipboard.writeText(`${origin}/mou-2/sign/${school.mou2Token}`);
    setCopiedId(school.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const filtered = schools.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      s.schoolName.toLowerCase().includes(q) ||
      s.institutionName.toLowerCase().includes(q) ||
      s.institutionCity.toLowerCase().includes(q)
    );
  });

  return (
    <FranchiseShell partner={partner} searchQuery={search} onSearchChange={setSearch}>
      {mouRequired ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center max-w-lg mx-auto my-8 space-y-4 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-[#081530] text-white flex items-center justify-center mx-auto">
            <Lock size={24} />
          </div>
          <h2 className="text-xl font-black text-[#081530]">MOU-1 Signature Required</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Please complete the digital signing of MOU-1 first to view connected schools and MOU-2 links.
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
        <div>
          <h1 className="text-2xl font-black text-[#081530] tracking-tight">Connected schools</h1>
          <p className="text-xs font-medium text-slate-500 mt-0.5">
            Track school verification, data uploads, and MOU-2 signatures across all your trusts.
          </p>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl p-10 text-center text-xs text-slate-400">Loading schools...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center space-y-2 border border-slate-200/80">
            <GraduationCap size={32} className="mx-auto text-slate-300" />
            <p className="text-sm font-bold text-slate-700">No schools found</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-5">School</th>
                    <th className="py-3.5 px-4">Trust / Institution</th>
                    <th className="py-3.5 px-4">Students</th>
                    <th className="py-3.5 px-4">MOU-2 Status</th>
                    <th className="py-3.5 px-5 text-right">MOU-2 Signing Link</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/60">
                      <td className="py-4 px-5 font-extrabold text-[#081530]">{s.schoolName}</td>
                      <td className="py-4 px-4">
                        <Link href={`/institutions/${s.institutionId}`} className="font-bold text-blue-600 hover:underline">
                          {s.institutionName}
                        </Link>
                        <div className="text-[11px] text-slate-400">{s.institutionCity}</div>
                      </td>
                      <td className="py-4 px-4 font-bold text-slate-700">{s.studentStrength}</td>
                      <td className="py-4 px-4">
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                            s.mou2Status === 'SIGNED'
                              ? 'bg-[#081530] text-white'
                              : 'bg-[#fef3c7] text-[#92400e]'
                          }`}
                        >
                          {s.mou2Status === 'SIGNED' ? 'Signed' : 'Pending'}
                        </span>
                      </td>
                      <td className="py-4 px-5 text-right">
                        {s.mou2Status === 'SIGNED' ? (
                          <span className="text-[11px] font-semibold text-emerald-600">Executed</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => copyMou2Link(s)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#e8f0fe] text-[#081530] font-bold text-[11px] cursor-pointer"
                          >
                            {copiedId === s.id ? <Check size={12} /> : <Copy size={12} />}
                            <span>{copiedId === s.id ? 'Copied Link' : 'Copy Link for Trustee'}</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
      )}
    </FranchiseShell>
  );
}

