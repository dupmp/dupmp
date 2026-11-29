import { Cloud, FileText, LayoutDashboard, LogIn, LogOut, Moon, ShieldCheck, Sun, UserCheck, UserPlus, Users } from 'lucide-react';
import { BRAND_LOGO_DATA_URL } from '../data/dupmpSeedData';
import { toBanglaDigits } from '../utils/policeFormatters';

export type ActiveTab = 'dashboard' | 'directory' | 'pending' | 'gas-export';

interface TopBarProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenNewMember: () => void;
  onOpenServerPdf: () => void;
  memberCount: number;
  pendingCount: number;
  userEmail: string | null;
  isAdmin: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function TopBar({
  activeTab,
  onChangeTab,
  theme,
  onToggleTheme,
  onOpenNewMember,
  onOpenServerPdf,
  memberCount,
  pendingCount,
  userEmail,
  isAdmin,
  onSignIn,
  onSignOut
}: TopBarProps) {
  const navItems: Array<{ id: ActiveTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'dashboard', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
    { id: 'directory', label: `সদস্য ডিরেক্টরি (${toBanglaDigits(memberCount)})`, icon: Users },
    { id: 'pending', label: `অপেক্ষমাণ (${toBanglaDigits(pendingCount)})`, icon: UserCheck },
    { id: 'gas-export', label: 'Cloudflare ও শিট', icon: Cloud }
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onChangeTab('dashboard')}
          className="flex items-center gap-3 text-left shrink-0 cursor-pointer"
        >
          <img
            src={BRAND_LOGO_DATA_URL}
            alt="DUPMP Logo"
            className="w-10 h-10 rounded-full object-cover border-2 border-amber-500 bg-white shrink-0"
          />
          <div>
            <div className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-50 leading-tight whitespace-nowrap">
              Dumki Upzila Police Member Portal (DUPMP)
            </div>
            <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1.5 whitespace-nowrap">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-700 dark:text-amber-400 shrink-0" />
              পটুয়াখালী জেলা পুলিশ · দুমকি উপজেলা
            </div>
          </div>
        </button>

        <nav className="hidden xl:flex items-center gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-blue-900 text-white dark:bg-blue-700 dark:text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenServerPdf}
            className="hidden sm:inline-flex px-3 py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-white text-xs sm:text-sm font-bold items-center gap-1.5 whitespace-nowrap shadow-sm cursor-pointer"
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>সার্ভার PDF ডাউনলোড</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="থিম পরিবর্তন করুন"
            className="px-2.5 sm:px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            {theme === 'light' ? (
              <>
                <Moon className="w-4 h-4 text-blue-900" />
                <span className="hidden md:inline">ডার্ক</span>
              </>
            ) : (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span className="hidden md:inline">লাইট</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenNewMember}
            className="px-3 sm:px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shadow-sm cursor-pointer"
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span className="hidden md:inline">নতুন সদস্য এন্ট্রি</span>
            <span className="md:hidden">এন্ট্রি</span>
          </button>

          {userEmail ? (
            <button
              type="button"
              onClick={onSignOut}
              title={`${userEmail} (${isAdmin ? 'এডমিন' : 'সদস্য'}) — লগআউট`}
              className="px-2.5 sm:px-3 py-2 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden lg:inline">{isAdmin ? 'এডমিন লগআউট' : 'লগআউট'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="px-3 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span>Google লগইন</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile / tablet navigation bar */}
      <div className="xl:hidden border-t border-slate-200 dark:border-slate-800 px-3 py-2 flex items-center gap-1.5 overflow-x-auto bg-slate-50 dark:bg-slate-900/70">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-blue-900 text-white dark:bg-blue-700'
                  : 'text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={onOpenServerPdf}
          className="sm:hidden px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap bg-teal-700 text-white cursor-pointer"
        >
          <FileText className="w-3.5 h-3.5 shrink-0" />
          <span>সার্ভার PDF</span>
        </button>
      </div>
    </header>
  );
}
