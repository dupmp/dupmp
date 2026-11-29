import { Building2, MapPin, Megaphone, PieChart, Shield, Users, UserCheck, Clock, ArrowRight } from 'lucide-react';
import { DUMKI_UNIONS, INITIAL_NOTICES, POLICE_RANKS, type PoliceMember } from '../data/dupmpSeedData';
import { calcRetirementDate, normalizeDumkiUnion, toBanglaDigits } from '../utils/policeFormatters';

interface StatsDashboardProps {
  members: PoliceMember[];
  onFilterByUnion: (unionName: string) => void;
  onFilterByRank: (rank: string) => void;
  onFilterByGender: (gender: 'পুরুষ' | 'মহিলা' | '') => void;
  onOpenDirectory: () => void;
  onOpenGasExporter: () => void;
}

const RANK_COLORS = ['#1d4ed8', '#d97706', '#059669', '#0284c7', '#7c3aed', '#0d9488'];

export function StatsDashboard({
  members,
  onFilterByUnion,
  onFilterByRank,
  onFilterByGender,
  onOpenDirectory,
  onOpenGasExporter
}: StatsDashboardProps) {
  const total = members.length;
  const maleCount = members.filter((m) => m.gender === 'পুরুষ').length;
  const femaleCount = members.filter((m) => m.gender === 'মহিলা').length;

  const unitCounts: Record<string, number> = {};
  members.forEach((m) => {
    const key = m.mainUnit || m.unit || 'অনির্ধারিত';
    unitCounts[key] = (unitCounts[key] || 0) + 1;
  });
  const unitEntries = Object.entries(unitCounts).sort((a, b) => b[1] - a[1]);

  // স্থায়ী ঠিকানার ৫টি ইউনিয়ন ভিত্তিক পরিসংখ্যান
  const permUnionCounts: Record<string, number> = {};
  DUMKI_UNIONS.forEach((u) => {
    permUnionCounts[u] = 0;
  });
  members.forEach((m) => {
    const canonical = normalizeDumkiUnion(m.permUnion) || 'অনির্ধারিত';
    permUnionCounts[canonical] = (permUnionCounts[canonical] || 0) + 1;
  });
  const unionEntries = Object.entries(permUnionCounts);

  // র‌্যাংক ম্যাট্রিক্স
  const rankMap: Record<string, { rank: string; total: number; male: number; female: number }> = {};
  POLICE_RANKS.forEach((r) => {
    rankMap[r] = { rank: r, total: 0, male: 0, female: 0 };
  });
  members.forEach((m) => {
    if (!rankMap[m.rank]) {
      rankMap[m.rank] = { rank: m.rank, total: 0, male: 0, female: 0 };
    }
    rankMap[m.rank].total += 1;
    if (m.gender === 'মহিলা') rankMap[m.rank].female += 1;
    else rankMap[m.rank].male += 1;
  });
  const rankTable = Object.values(rankMap).filter((r) => r.total > 0);

  const oneYearLater = Date.now() + 365 * 86400000;
  const upcomingRetire = members.filter((m) => {
    const ret = calcRetirementDate(m.dob);
    if (!ret) return false;
    const t = new Date(ret).getTime();
    return !Number.isNaN(t) && t <= oneYearLater;
  }).length;

  // ডোনাট গ্রেডিয়েন্ট
  let acc = 0;
  const slices: string[] = [];
  rankTable.forEach((r, idx) => {
    const col = RANK_COLORS[idx % RANK_COLORS.length];
    const pct = total ? (r.total / total) * 100 : 0;
    slices.push(`${col} ${acc.toFixed(2)}% ${(acc + pct).toFixed(2)}%`);
    acc += pct;
  });
  const donutStyle = {
    background: slices.length ? `conic-gradient(${slices.join(',')})` : 'conic-gradient(#64748b 0 100%)'
  };

  // সময়ের অভিবাদন
  const now = new Date();
  const hour = now.getHours();
  const greetWord = hour < 5 ? 'শুভ রাত্রি' : hour < 12 ? 'শুভ সকাল' : hour < 15 ? 'শুভ দুপুর' : hour < 18 ? 'শুভ বিকাল' : 'শুভ সন্ধ্যা';
  const DAYS = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
  const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

  return (
    <div className="space-y-6">
      {/* Official Hero Command Header */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
              <span className="text-amber-700 dark:text-amber-400 tracking-wide">
                বাংলাদেশ পুলিশ · শৃঙ্খলা · নিরাপত্তা · প্রগতি
              </span>
              <span className="text-slate-400 dark:text-slate-600">|</span>
              <span className="text-slate-700 dark:text-slate-200">
                <strong className="text-blue-900 dark:text-amber-300">{greetWord}</strong> ·{' '}
                {DAYS[now.getDay()]}, {toBanglaDigits(now.getDate())} {MONTHS[now.getMonth()]} {toBanglaDigits(now.getFullYear())}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              দুমকি উপজেলা পুলিশ সদস্য তথ্য ও পরিসংখ্যান কেন্দ্র
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
              পটুয়াখালী জেলা পুলিশ — দুমকি উপজেলার ৫টি স্থায়ী ইউনিয়ন অনুযায়ী সদস্য পরিসংখ্যান, ১০ ডিজিটের যাচাইকৃত বিপি নম্বর ও PIMS ব্যবস্থাপনা।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenDirectory}
              className="px-4 py-2.5 rounded-lg bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 dark:hover:bg-blue-600 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>সদস্য তালিকা দেখুন</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenGasExporter}
              className="px-4 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 text-sm font-semibold cursor-pointer"
            >
              Cloudflare ও শিট ইমপোর্ট
            </button>
          </div>
        </div>
      </section>

      {/* Notice Ticker */}
      <div className="rounded-xl border border-blue-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center overflow-hidden h-11 shadow-sm">
        <div className="h-full px-4 bg-amber-500 text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-2 shrink-0">
          <Megaphone className="w-4 h-4" />
          <span>নোটিশ</span>
        </div>
        <div className="flex-1 overflow-hidden whitespace-nowrap px-4">
          <div className="inline-flex items-center gap-8 text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-100">
            {INITIAL_NOTICES.map((n) => (
              <span key={n.id} className="inline-flex items-center gap-1.5">
                <strong className="text-amber-700 dark:text-amber-400">★ {n.title}:</strong>
                <span>{n.body}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Executive KPI Strip (Clean hairline cards, zero left-border stripes, high contrast in Light & Dark) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <button
          type="button"
          onClick={() => {
            onFilterByGender('');
            onOpenDirectory();
          }}
          className="col-span-2 md:col-span-1 rounded-xl bg-blue-900 dark:bg-blue-950 border border-blue-800 dark:border-blue-800 p-5 text-left text-white shadow-sm hover:bg-blue-800 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-blue-100">মোট সক্রিয় সদস্য</span>
            <Shield className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-bold tabular-nums">{toBanglaDigits(total)}</div>
          <div className="text-[11px] text-blue-200 mt-1">দুমকি উপজেলা ফোর্স</div>
        </button>

        <button
          type="button"
          onClick={() => onFilterByGender('পুরুষ')}
          className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 text-left shadow-sm hover:border-blue-500 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">পুরুষ সদস্য</span>
            <Users className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">{toBanglaDigits(maleCount)}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">ক্লিক করে ফিল্টার করুন</div>
        </button>

        <button
          type="button"
          onClick={() => onFilterByGender('মহিলা')}
          className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 text-left shadow-sm hover:border-blue-500 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">নারী সদস্য</span>
            <UserCheck className="w-4 h-4 text-pink-600 dark:text-pink-400" />
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">{toBanglaDigits(femaleCount)}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">ক্লিক করে ফিল্টার করুন</div>
        </button>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">মোট কর্মস্থল / ইউনিট</span>
            <Building2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">{toBanglaDigits(unitEntries.length)}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">সক্রিয় কর্মস্থল সংখ্যা</div>
        </div>

        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">আসন্ন অবসর (১ বছর)</span>
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-3xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">{toBanglaDigits(upcomingRetire)}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">৫৯ বছর পূর্ণ হওয়ার ভিত্তিক</div>
        </div>
      </div>

      {/* Main Analytics Grid: Rank Donut & Matrix + Unit + Permanent Address Union Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Rank Donut & Matrix */}
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-5">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                <PieChart className="w-5 h-5 text-blue-800 dark:text-amber-400" />
                <span>পদ অনুযায়ী জনবল (ডোনাট ও ছক)</span>
              </h2>
              <button
                type="button"
                onClick={onOpenDirectory}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                সব সদস্য দেখুন
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6 mb-6">
              <div className="relative w-36 h-36 rounded-full shrink-0" style={donutStyle}>
                <div className="absolute inset-6 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center">
                  <strong className="text-2xl font-bold text-slate-900 dark:text-slate-50 tabular-nums">{toBanglaDigits(total)}</strong>
                  <span className="text-[11px] text-slate-600 dark:text-slate-400">মোট সদস্য</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1 w-full">
                {rankTable.map((r, idx) => (
                  <button
                    key={r.rank}
                    type="button"
                    onClick={() => onFilterByRank(r.rank)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 hover:border-blue-500 text-left transition-colors cursor-pointer"
                  >
                    <span
                      className="w-3 h-3 rounded-sm shrink-0"
                      style={{ backgroundColor: RANK_COLORS[idx % RANK_COLORS.length] }}
                    />
                    <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      {r.rank} ({toBanglaDigits(r.total)})
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-sm tabular-nums">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200">
                  <th className="py-2.5 px-3 text-left font-bold">পদবী / র‌্যাংক</th>
                  <th className="py-2.5 px-3 text-center font-bold">মোট</th>
                  <th className="py-2.5 px-3 text-center font-bold">পুরুষ</th>
                  <th className="py-2.5 px-3 text-center font-bold">নারী</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {rankTable.map((r) => (
                  <tr
                    key={r.rank}
                    onClick={() => onFilterByRank(r.rank)}
                    className="hover:bg-blue-50 dark:hover:bg-slate-800/50 cursor-pointer"
                  >
                    <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100">{r.rank}</td>
                    <td className="py-2.5 px-3 text-center font-bold text-slate-900 dark:text-slate-50">{toBanglaDigits(r.total)}</td>
                    <td className="py-2.5 px-3 text-center font-semibold text-blue-700 dark:text-blue-400">{toBanglaDigits(r.male)}</td>
                    <td className="py-2.5 px-3 text-center font-semibold text-pink-700 dark:text-pink-400">{toBanglaDigits(r.female)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-amber-50 dark:bg-amber-950/30 font-bold text-amber-900 dark:text-amber-300 border-t border-slate-300 dark:border-slate-700">
                  <td className="py-2.5 px-3">মোট</td>
                  <td className="py-2.5 px-3 text-center">{toBanglaDigits(total)}</td>
                  <td className="py-2.5 px-3 text-center">{toBanglaDigits(maleCount)}</td>
                  <td className="py-2.5 px-3 text-center">{toBanglaDigits(femaleCount)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>

        {/* Right: Workplace Units + Permanent Address Union Breakdown */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Workplace Breakdown */}
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2 mb-4">
              <Building2 className="w-5 h-5 text-blue-800 dark:text-amber-400" />
              <span>কর্মস্থল / Unit অনুযায়ী জনবল</span>
            </h2>
            <div className="space-y-3">
              {unitEntries.map(([unitName, count]) => {
                const pct = total ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={unitName} className="space-y-1">
                    <div className="flex justify-between text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                      <span>{unitName}</span>
                      <span>
                        <strong>{toBanglaDigits(count)}</strong> ({toBanglaDigits(pct)}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-800 to-amber-500 dark:from-blue-600 dark:to-amber-400"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Permanent Address Union Breakdown (THE KEY NEW REQUIREMENT) */}
          <section className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-blue-200 dark:border-blue-900/60 p-6 shadow-sm">
            <div className="flex items-start justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-blue-800 dark:text-amber-400 shrink-0" />
                  <span>ইউনিয়ন ভিত্তিক পরিসংখ্যান (স্থায়ী ঠিকানা)</span>
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  দুমকী উপজেলার ৫টি ইউনিয়ন · যেকোনো ইউনিয়নে ক্লিক করে সদস্য দেখুন
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {unionEntries.map(([unionName, count]) => {
                const pct = total ? Math.round((count / total) * 100) : 0;
                return (
                  <button
                    key={unionName}
                    type="button"
                    onClick={() => onFilterByUnion(unionName)}
                    className="w-full text-left p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 hover:border-blue-600 dark:hover:border-amber-400 transition-colors cursor-pointer"
                  >
                    <div className="flex justify-between text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 tabular-nums mb-1.5">
                      <span>{unionName}</span>
                      <span>
                        <strong className="text-blue-900 dark:text-amber-300">{toBanglaDigits(count)} জন</strong>{' '}
                        <span className="text-slate-500 dark:text-slate-400">({toBanglaDigits(pct)}%)</span>
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-900 via-blue-600 to-amber-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
