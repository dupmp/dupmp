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
      <div className="max-w-[1380px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => onChangeTab('dashboard')}
          className="flex items-center gap-2.5 text-left min-w-0 shrink cursor-pointer"
        >
          <img
            src={BRAND_LOGO_DATA_URL}
            alt="DUPMP Logo"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover border-2 border-amber-500 bg-white shrink-0"
          />
          <div className="min-w-0">
            <div className="font-bold text-xs sm:text-sm md:text-base text-slate-900 dark:text-slate-50 leading-tight truncate">
              <span className="hidden sm:inline">Dumki Upzila Police Member Portal (DUPMP)</span>
              <span className="sm:hidden">DUPMP পোর্টাল</span>
            </div>
            <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400 flex items-center gap-1 truncate">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-700 dark:text-amber-400 shrink-0" />
              <span className="truncate">পটুয়াখালী জেলা পুলিশ · দুমকি উপজেলা</span>
            </div>
          </div>
        </button>

        <nav className="hidden 2xl:flex items-center gap-1 shrink-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeTab(item.id)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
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

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenServerPdf}
            className="hidden md:inline-flex px-2.5 lg:px-3 py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-white text-xs font-bold items-center gap-1.5 whitespace-nowrap shadow-sm cursor-pointer"
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>সার্ভার PDF</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'ডার্ক মোড' : 'লাইট মোড'}
            title={theme === 'light' ? 'ডার্ক মোড চালু করুন' : 'লাইট মোড চালু করুন'}
            className="p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-100 inline-flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-800 cursor-pointer shrink-0"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4 text-blue-900" />
            ) : (
              <Sun className="w-4 h-4 text-amber-400" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenNewMember}
            className="px-2.5 sm:px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shadow-sm cursor-pointer shrink-0"
          >
            <UserPlus className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline">নতুন সদস্য এন্ট্রি</span>
            <span className="lg:hidden">এন্ট্রি</span>
          </button>

          {userEmail ? (
            <button
              type="button"
              onClick={onSignOut}
              title={`${userEmail.replace(/^bp(\d{10})@dupmp\.local$/i, 'BP $1')} (${isAdmin ? 'এডমিন' : 'সদস্য'}) — লগআউট করতে ক্লিক করুন`}
              className="px-2.5 sm:px-3 py-2 rounded-lg border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isAdmin
                  ? 'এডমিন লগআউট'
                  : /^bp(\d{10})@dupmp\.local$/i.test(userEmail)
                    ? `বিপি ${userEmail.slice(2, 12)} (লগআউট)`
                    : 'সদস্য লগআউট'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="px-2.5 sm:px-3 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shadow-sm shrink-0"
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span>লগইন</span>
            </button>
          )}
        </div>
      </div>

      {/* Sub-navigation bar (always visible below 2xl so 1280px/1366px laptops never clip header actions) */}
      <div className="2xl:hidden border-t border-slate-200 dark:border-slate-800 px-3 sm:px-6 py-2 flex items-center gap-1.5 overflow-x-auto bg-slate-50 dark:bg-slate-900/70">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0 ${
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
          className="md:hidden px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap bg-teal-700 text-white cursor-pointer shrink-0"
        >
          <FileText className="w-3.5 h-3.5 shrink-0" />
          <span>সার্ভার PDF</span>
        </button>
      </div>
    </header>
  );
}
