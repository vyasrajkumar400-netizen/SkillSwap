import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  CalendarClock,
  ChevronDown,
  Coins,
  Compass,
  Download,
  LayoutDashboard,
  Menu,
  Moon,
  RotateCcw,
  Sun,
  Wallet,
  X,
} from 'lucide-react';
import { AppPage, LedgerTransaction, Member } from '../types/skillswap';
import { calculateWalletSummary } from '../engine/skillswapEngine';

interface AppShellProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  members: Member[];
  activeMember: Member;
  transactions: LedgerTransaction[];
  onSwitchMember: (memberId: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onResetDemo: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: AppPage;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'marketplace', label: 'Marketplace', icon: Compass },
  { id: 'wallet', label: 'My Wallet', icon: Wallet },
  { id: 'sessions', label: 'My Sessions', icon: CalendarClock },
  { id: 'mentor', label: 'Mentor Desk', icon: Briefcase },
];

const PAGE_TITLES: Record<AppPage, string> = {
  dashboard: 'Home / Dashboard',
  marketplace: 'Skill Marketplace',
  wallet: 'Credit Wallet',
  sessions: 'My Sessions',
  mentor: 'Mentor Desk',
};

export function AppShell({
  activePage,
  onNavigate,
  members,
  activeMember,
  transactions,
  onSwitchMember,
  darkMode,
  onToggleDarkMode,
  onResetDemo,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [hasZipBundle, setHasZipBundle] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || window.location.protocol === 'file:') {
      return;
    }
    fetch('/skillswap-github-vercel.zip', { method: 'HEAD' })
      .then((res) => {
        const ct = res.headers.get('content-type') ?? '';
        if (res.ok && ct.includes('zip')) {
          setHasZipBundle(true);
        }
      })
      .catch(() => {});
  }, []);

  const wallet = calculateWalletSummary(
    activeMember.id,
    transactions,
    activeMember.startingCredits
  );

  const handleNavClick = (page: AppPage) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen skillswap-canvas-bg text-[#28323C] dark:text-[#EDF1F5] flex relative isolate transition-colors duration-200">
      {/* Subtle Architectural Dot-Matrix Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 skillswap-dot-field"
      />

      {/* Desktop Sidebar (#F1EFE8) */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#E5E2DA] bg-[#F1EFE8]/95 backdrop-blur-md dark:border-[#29323D] dark:bg-[#151A20]/95 transition-colors duration-200">
        <div className="px-5 h-16 flex items-center gap-3 border-b border-[#E5E2DA] dark:border-[#29323D]">
          <div className="h-8 w-8 rounded-lg bg-[#526B82] text-white flex items-center justify-center shrink-0 shadow-xs">
            <BookOpen className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <span className="font-display font-bold text-base tracking-tight text-[#28323C] dark:text-[#EDF1F5] block leading-tight">
              SkillSwap
            </span>
            <span className="text-[11px] text-[#687580] dark:text-[#9CA8B4] block truncate">
              Teach One Hour. Learn One Hour.
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B82] ${
                  isActive
                    ? 'bg-white text-[#28323C] border border-[#E5E2DA] shadow-[0_1px_2px_rgba(40,50,60,0.04)] dark:bg-[#1F2730] dark:text-[#EDF1F5] dark:border-[#2E3844]'
                    : 'text-[#687580] hover:bg-[#E8EDF1] hover:text-[#28323C] dark:text-[#9CA8B4] dark:hover:bg-[#202730] dark:hover:text-[#EDF1F5]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive
                      ? 'text-[#526B82] dark:text-[#8DA9C4]'
                      : 'text-[#687580] dark:text-[#9CA8B4]'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#E5E2DA] dark:border-[#29323D] space-y-1.5">
          <button
            type="button"
            onClick={onToggleDarkMode}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-[#687580] hover:bg-[#E8EDF1] hover:text-[#28323C] dark:text-[#9CA8B4] dark:hover:bg-[#202730] dark:hover:text-[#EDF1F5] transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2">
              {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span>{darkMode ? 'Light Appearance' : 'Dark Appearance'}</span>
            </span>
          </button>
          {hasZipBundle && (
            <>
              <a
                href="/skillswap-github-vercel.zip"
                download="SkillSwap-GitHub-Vercel.zip"
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#526B82] hover:bg-[#E8EDF1] hover:text-[#28323C] dark:text-[#A3BFD6] dark:hover:bg-[#202730] dark:hover:text-[#EDF1F5] transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download Source (.zip)</span>
              </a>
              <a
                href="/skillswap-standalone.html"
                download="SkillSwap.html"
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#687580] hover:bg-[#E8EDF1] hover:text-[#28323C] dark:text-[#9CA8B4] dark:hover:bg-[#202730] dark:hover:text-[#EDF1F5] transition-colors"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download App (.html)</span>
              </a>
            </>
          )}
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#687580] hover:bg-rose-50/80 hover:text-rose-700 dark:text-[#9CA8B4] dark:hover:bg-rose-950/30 dark:hover:text-rose-300 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#28323C]/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] bg-[#F1EFE8] dark:bg-[#151A20] border-r border-[#E5E2DA] dark:border-[#29323D] flex flex-col h-full z-10">
            <div className="px-4 h-16 flex items-center justify-between border-b border-[#E5E2DA] dark:border-[#29323D]">
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7 rounded-lg bg-[#526B82] text-white flex items-center justify-center">
                  <BookOpen className="h-3.5 w-3.5" />
                </div>
                <span className="font-display font-bold text-base text-[#28323C] dark:text-[#EDF1F5]">
                  SkillSwap
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-[#687580] hover:bg-[#E8EDF1] dark:text-[#9CA8B4] dark:hover:bg-[#202730]"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-4 border-b border-[#E5E2DA] dark:border-[#29323D]">
              <label
                htmlFor="mobile-member-select"
                className="block text-xs font-medium text-[#687580] dark:text-[#9CA8B4] mb-1.5"
              >
                Active Demo Member
              </label>
              <select
                id="mobile-member-select"
                value={activeMember.id}
                onChange={(e) => onSwitchMember(e.target.value)}
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] px-3 py-2 text-sm font-medium text-[#28323C] dark:text-[#EDF1F5]"
              >
                {members.map((m) => {
                  const bal = calculateWalletSummary(
                    m.id,
                    transactions,
                    m.startingCredits
                  ).balance;
                  return (
                    <option key={m.id} value={m.id}>
                      {m.name} ({bal} credits)
                    </option>
                  );
                })}
              </select>
            </div>

            <nav className="flex-1 px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-white text-[#28323C] border border-[#E5E2DA] dark:bg-[#1F2730] dark:text-[#EDF1F5] dark:border-[#2E3844]'
                        : 'text-[#687580] hover:bg-[#E8EDF1] hover:text-[#28323C] dark:text-[#9CA8B4] dark:hover:bg-[#202730]'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#526B82] dark:text-[#8DA9C4]' : ''
                      }`}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-[#E5E2DA] dark:border-[#29323D] space-y-2">
              <button
                type="button"
                onClick={onToggleDarkMode}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-[#687580] hover:bg-[#E8EDF1] hover:text-[#28323C] dark:text-[#9CA8B4] dark:hover:bg-[#202730]"
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                <span>{darkMode ? 'Light Appearance' : 'Dark Appearance'}</span>
              </button>
              {hasZipBundle && (
                <>
                  <a
                    href="/skillswap-github-vercel.zip"
                    download="SkillSwap-GitHub-Vercel.zip"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-[#526B82] hover:bg-[#E8EDF1] dark:text-[#A3BFD6] dark:hover:bg-[#202730]"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download Source (.zip)</span>
                  </a>
                  <a
                    href="/skillswap-standalone.html"
                    download="SkillSwap.html"
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-[#687580] hover:bg-[#E8EDF1] dark:text-[#9CA8B4] dark:hover:bg-[#202730]"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download App (.html)</span>
                  </a>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setResetConfirmOpen(true);
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-rose-700 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset Demo Data</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-14 sm:h-16 bg-[#F7F4EB]/85 dark:bg-[#12161B]/85 backdrop-blur-md border-b border-[#E5E2DA] dark:border-[#29323D] px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4 transition-colors duration-200">
          {/* Left Zone: Mobile Menu + Page Context */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg text-[#687580] hover:bg-[#E8EDF1] hover:text-[#28323C] dark:text-[#9CA8B4] dark:hover:bg-[#202730] shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <span className="lg:hidden font-display font-bold text-lg sm:text-xl tracking-[-0.03em] text-[#28323C] dark:text-[#EDF1F5] whitespace-nowrap leading-none">
                Skill<span className="text-[#526B82] dark:text-[#8DA9C4]">Swap</span>
              </span>
              <span className="hidden lg:inline-block text-sm font-semibold text-[#28323C] dark:text-[#EDF1F5] truncate">
                {PAGE_TITLES[activePage]}
              </span>
            </div>
          </div>

          {/* Right Zone: Member Switcher + Credit Indicator + Roll No Badge */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Desktop/Tablet Member Selector */}
            <div className="relative hidden sm:block">
              <label htmlFor="desktop-member-select" className="sr-only">
                Switch demo member
              </label>
              <select
                id="desktop-member-select"
                value={activeMember.id}
                onChange={(e) => onSwitchMember(e.target.value)}
                className="appearance-none rounded-lg border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] pl-3 pr-8 py-1.5 text-xs sm:text-sm font-medium text-[#28323C] dark:text-[#EDF1F5] hover:bg-[#E8EDF1]/60 dark:hover:bg-[#242C36] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B82] cursor-pointer transition-colors"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="h-3.5 w-3.5 text-[#687580] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>

            {/* Compact Mobile Member Switcher */}
            <div className="relative sm:hidden">
              <label htmlFor="compact-member-select" className="sr-only">
                Switch demo member
              </label>
              <select
                id="compact-member-select"
                value={activeMember.id}
                onChange={(e) => onSwitchMember(e.target.value)}
                className="appearance-none rounded-lg border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] pl-2 pr-6 py-1 text-xs font-medium text-[#28323C] dark:text-[#EDF1F5] max-w-[96px] truncate"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name.split(' ')[0]}
                  </option>
                ))}
              </select>
              <ChevronDown className="h-3 w-3 text-[#687580] pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2" />
            </div>

            {/* Credit Balance Indicator */}
            <button
              type="button"
              onClick={() => onNavigate('wallet')}
              title="Open Credit Wallet"
              className="flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] px-2.5 py-1 sm:py-1.5 text-xs sm:text-sm font-medium text-[#28323C] dark:text-[#EDF1F5] hover:bg-[#E8EDF1] dark:hover:bg-[#242C36] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#526B82]"
            >
              <Coins className="h-3.5 w-3.5 text-[#526B82] dark:text-[#8DA9C4] shrink-0" />
              <span className="font-mono font-semibold tabular-nums">
                {wallet.balance}
              </span>
              <span className="hidden md:inline text-[#687580] dark:text-[#9CA8B4] text-xs">
                credits
              </span>
            </button>

            {/* Student Roll Number Badge — Always visible on desktop & mobile */}
            <div
              className="flex items-center gap-1.5 rounded-lg border border-[#DCE5EA] dark:border-[#2E3947] bg-[#E9EEF2] dark:bg-[#202730] px-2 sm:px-2.5 py-1 sm:py-1.5 text-[11px] sm:text-xs font-medium text-[#28323C] dark:text-[#EDF1F5] whitespace-nowrap shrink-0"
              aria-label="Student Roll Number 2601040019"
            >
              <span className="text-[#687580] dark:text-[#9CA8B4] hidden sm:inline">
                Roll No:
              </span>
              <span className="font-mono font-semibold text-[#526B82] dark:text-[#A3BFD6] tabular-nums tracking-tight">
                2601040019
              </span>
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Reset Demo Data Confirmation Modal */}
      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#28323C]/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-dialog-title"
        >
          <div className="w-full max-w-md rounded-xl border border-[#E5E2DA] dark:border-[#29323D] bg-white dark:bg-[#191F26] p-6 shadow-lg">
            <h3
              id="reset-dialog-title"
              className="font-display text-lg font-semibold text-[#28323C] dark:text-[#EDF1F5]"
            >
              Reset Demo Data?
            </h3>
            <p className="mt-2 text-sm text-[#687580] dark:text-[#9CA8B4] leading-relaxed">
              This will restore all 5 demo members, 14 skill offers, original wallet
              balances, and time slots. Any bookings, created offers, or ratings you
              added will be cleared.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#E5E2DA] dark:border-[#29323D] text-sm font-medium text-[#28323C] dark:text-[#EDF1F5] hover:bg-[#E8EDF1] dark:hover:bg-[#242C36] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  setResetConfirmOpen(false);
                }}
                className="px-4 py-2 rounded-lg bg-rose-700 hover:bg-rose-800 text-white text-sm font-medium transition-colors"
              >
                Restore Original Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
