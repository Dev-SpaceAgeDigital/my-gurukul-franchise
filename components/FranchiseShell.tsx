'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  FileText,
  Building2,
  GraduationCap,
  Wallet,
  Search,
  LogOut,
} from 'lucide-react';

interface FranchiseShellProps {
  children: React.ReactNode;
  partner?: {
    name?: string;
    franchiseCode?: string;
  } | null;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
}

export default function FranchiseShell({
  children,
  partner,
  searchQuery = '',
  onSearchChange,
}: FranchiseShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const navItems = [
    { label: 'Dashboard', href: '/dashboard', icon: Home, active: pathname === '/dashboard' },
    { label: 'MOU Agreement', href: '/mou', icon: FileText, active: pathname.startsWith('/mou') },
    { label: 'Institutions', href: '/institutions', icon: Building2, active: pathname.startsWith('/institutions') },
    { label: 'Schools', href: '/schools', icon: GraduationCap, active: pathname.startsWith('/schools') },
    { label: 'Payouts', href: '/payouts', icon: Wallet, active: pathname.startsWith('/payouts') },
  ];

  const initials = (partner?.name || 'FP')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || 'FP';

  return (
    <div className="min-h-screen flex bg-[#f4f7fc] text-[#0b1a36]">
      {/* Desktop Deep Navy Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#081530] text-white p-5 justify-between z-30">
        <div className="space-y-7">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-2.5 px-1">
            <img src="/my-gurukul.png" alt="My Gurukul" className="h-11 w-auto object-contain brightness-110" />
          </Link>

          <div className="px-1">
            <span className="inline-block px-3 py-1 rounded-full border border-white/20 text-[10px] font-bold tracking-widest uppercase text-blue-200">
              FRANCHISE PORTAL
            </span>
          </div>

          {/* Nav Links */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all ${
                    item.active
                      ? 'bg-[#8db4f8] text-[#081530] shadow-md'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Zero-Cash Policy Box */}
        <div className="rounded-2xl bg-[#0f2247] border border-white/10 p-4 space-y-1.5">
          <p className="text-xs font-extrabold text-white">Zero-cash policy</p>
          <p className="text-[11px] leading-relaxed text-slate-300">
            Schools pay SpaceAge Digital LLP digitally. Never accept cash.
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen pb-20 lg:pb-8">
        {/* Desktop Top Header */}
        <header className="hidden lg:flex items-center justify-between px-8 py-4 bg-white/70 backdrop-blur-md border-b border-slate-200/70 sticky top-0 z-20">
          <div className="relative w-80">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search institutions or schools"
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-white border border-slate-200/90 text-xs font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-xs font-extrabold text-[#0b1a36]">{partner?.name || 'Franchise Partner'}</div>
              <div className="text-[11px] font-semibold text-slate-500">{partner?.franchiseCode || 'MGF-0001'}</div>
            </div>
            <div className="w-9 h-9 rounded-full bg-[#081530] text-white font-bold text-xs flex items-center justify-center">
              {initials}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Sign out"
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 flex items-center justify-center transition-colors cursor-pointer"
            >
              <LogOut size={15} />
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-5 lg:py-7 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 px-3 py-2 flex items-center justify-around z-30">
        {[
          { label: 'Home', href: '/dashboard', icon: Home, active: pathname === '/dashboard' },
          { label: 'MOU', href: '/mou', icon: FileText, active: pathname.startsWith('/mou') },
          { label: 'Institutions', href: '/institutions', icon: Building2, active: pathname.startsWith('/institutions') },
          { label: 'Payouts', href: '/payouts', icon: Wallet, active: pathname.startsWith('/payouts') },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 px-4 py-1.5 rounded-2xl text-[11px] font-bold transition-all ${
                item.active ? 'bg-[#e8f0fe] text-[#081530]' : 'text-slate-500'
              }`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

