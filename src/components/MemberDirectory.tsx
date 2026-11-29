import { useState } from 'react';
import { CheckSquare, Download, Eye, FileSpreadsheet, FileText, Pencil, Plus, RotateCcw, Search, Trash2, User, Users } from 'lucide-react';
import { BLOOD_GROUPS, DUMKI_UNIONS, POLICE_RANKS, UNITS_BY_MAIN_UNIT, type PoliceMember } from '../data/dupmpSeedData';
import { normalizeDumkiUnion, toBanglaDigits } from '../utils/policeFormatters';

function MemberAvatar({ photoDataUrl, nameBn }: { photoDataUrl?: string; nameBn: string }) {
  const [failed, setFailed] = useState(false);
  if (!photoDataUrl || failed) {
    return (
      <span className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0 border border-slate-300 dark:border-slate-600">
        <User className="w-4 h-4" />
      </span>
    );
  }
  return (
    <img
      src={photoDataUrl}
      alt={nameBn}
      onError={() => setFailed(true)}
      className="w-8 h-8 rounded-full object-cover shrink-0 border border-blue-400 dark:border-amber-500 bg-white"
    />
  );
}

export interface DirectoryFilters {
  search: string;
  mainUnit: string;
  rank: string;
  gender: string;
  bloodGroup: string;
  permUnion: string;
}

interface MemberDirectoryProps {
  members: PoliceMember[];
  filters: DirectoryFilters;
  selectedBps: string[];
  isAdmin: boolean;
  onToggleSelectBp: (bp: string) => void;
  onToggleSelectAll: (bps: string[], checked: boolean) => void;
  onDownloadServerPdf: (bps: string[], mode: 'pims' | 'roster') => void;
  onChangeFilters: (next: DirectoryFilters) => void;
  onResetFilters: () => void;
  onViewMember: (member: PoliceMember) => void;
  onEditMember: (member: PoliceMember) => void;
  onDeleteMember: (bpNumber: string) => void;
  onAddNew: () => void;
  onExportCsv: (rows: PoliceMember[]) => void;
  onOpenCsvImport: () => void;
}

export function MemberDirectory({
  members,
  filters,
  selectedBps,
  isAdmin,
  onToggleSelectBp,
  onToggleSelectAll,
  onDownloadServerPdf,
  onChangeFilters,
  onResetFilters,
  onViewMember,
  onEditMember,
  onDeleteMember,
  onAddNew,
  onExportCsv,
  onOpenCsvImport
}: MemberDirectoryProps) {
  const mainUnits = Object.keys(UNITS_BY_MAIN_UNIT);

  const filtered = members.filter((m) => {
    const q = filters.search.trim().toLowerCase();
    if (q) {
      const hay = [
        m.bpNumber,
        m.nameBn,
        m.nameEn,
        m.mobile,
        m.rank,
        m.mainUnit,
        m.unit,
        normalizeDumkiUnion(m.permUnion)
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (filters.mainUnit && m.mainUnit !== filters.mainUnit) return false;
    if (filters.rank && m.rank !== filters.rank) return false;
    if (filters.gender && m.gender !== filters.gender) return false;
    if (filters.bloodGroup && m.bloodGroup !== filters.bloodGroup) return false;
    if (filters.permUnion && normalizeDumkiUnion(m.permUnion) !== filters.permUnion) return false;
    return true;
  });

  const filteredBps = filtered.map((m) => m.bpNumber);
  const selectedFilteredBps = filteredBps.filter((bp) => selectedBps.includes(bp));
  const allFilteredSelected = filtered.length > 0 && selectedFilteredBps.length === filtered.length;

  return (
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-800 dark:text-amber-400" />
            <span>পুলিশ সদস্য ডিরেক্টরি ও ব্যবস্থাপনা</span>
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
            প্রদর্শিত সদস্য: <strong className="text-slate-900 dark:text-slate-100 tabular-nums">{toBanglaDigits(filtered.length)}</strong> জন · সকল বিপি নম্বর ১০-ডিজিট (শুরুতে ০ সহ) ফরম্যাটে
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onDownloadServerPdf(selectedFilteredBps, 'pims')}
            className="px-3 py-2 rounded-lg bg-teal-700 hover:bg-teal-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>সার্ভার PDF ডাউনলোড</span>
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenCsvImport}
              className="px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Google Sheet ইমপোর্ট</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => onExportCsv(filtered)}
            className="px-3 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Excel (CSV)</span>
          </button>
          <button
            type="button"
            onClick={onAddNew}
            className="px-3 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>নতুন সদস্য যোগ</span>
          </button>
        </div>
      </div>

      {/* Multi-Filter Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChangeFilters({ ...filters, search: e.target.value })}
            placeholder="১০-ডিজিট বিপি / নাম / মোবাইল খুঁজুন..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm outline-none focus:border-blue-600"
          />
        </div>

        <select
          value={filters.permUnion}
          onChange={(e) => onChangeFilters({ ...filters, permUnion: e.target.value })}
          className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm outline-none focus:border-blue-600"
        >
          <option value="">সব স্থায়ী ইউনিয়ন (দুমকি)</option>
          {DUMKI_UNIONS.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>

        <select
          value={filters.mainUnit}
          onChange={(e) => onChangeFilters({ ...filters, mainUnit: e.target.value })}
          className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm outline-none focus:border-blue-600"
        >
          <option value="">সব কর্মস্থল</option>
          {mainUnits.map((u) => (
            <option key={u} value={u}>
              {u}
            </option>
          ))}
        </select>

        <select
          value={filters.rank}
          onChange={(e) => onChangeFilters({ ...filters, rank: e.target.value })}
          className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm outline-none focus:border-blue-600"
        >
          <option value="">সব র‌্যাংক</option>
          {POLICE_RANKS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <select
          value={filters.bloodGroup}
          onChange={(e) => onChangeFilters({ ...filters, bloodGroup: e.target.value })}
          className="px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs sm:text-sm outline-none focus:border-blue-600"
        >
          <option value="">সব রক্তের গ্রুপ</option>
          {BLOOD_GROUPS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onResetFilters}
          className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>রিসেট</span>
        </button>
      </div>

      {/* Checkbox Selection Bar for Server PDF Download */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-blue-50/70 dark:bg-slate-800/70 border border-blue-200 dark:border-slate-700">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs sm:text-sm font-bold text-blue-950 dark:text-amber-300 inline-flex items-center gap-1.5 tabular-nums">
            <CheckSquare className="w-4 h-4 text-blue-700 dark:text-amber-400" />
            মার্ককৃত: {toBanglaDigits(selectedFilteredBps.length)} / {toBanglaDigits(filtered.length)} জন
          </span>
          <button
            type="button"
            onClick={() => onToggleSelectAll(filteredBps, true)}
            disabled={filtered.length === 0 || allFilteredSelected}
            className="px-2.5 py-1 rounded-md border border-blue-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-blue-900 dark:text-slate-100 hover:bg-blue-100 dark:hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold cursor-pointer"
          >
            সব মার্ক করুন
          </button>
          <button
            type="button"
            onClick={() => onToggleSelectAll(filteredBps, false)}
            disabled={selectedFilteredBps.length === 0}
            className="px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold cursor-pointer"
          >
            মার্ক সরান
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onDownloadServerPdf(selectedFilteredBps, 'pims')}
            className="px-3 py-1.5 rounded-lg bg-teal-700 hover:bg-teal-600 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>সার্ভার PDF ডাউনলোড (PIMS)</span>
          </button>
          <button
            type="button"
            onClick={() => onDownloadServerPdf(selectedFilteredBps, 'roster')}
            className="px-3 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 dark:bg-blue-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>তালিকা PDF</span>
          </button>
        </div>
      </div>

      {/* Directory Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full text-sm text-left tabular-nums">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-b border-slate-200 dark:border-slate-700">
              <th className="py-3 px-3 font-bold">ক্রমিক</th>
              <th className="py-3 px-3 font-bold">বিপি নং (১০ ডিজিট)</th>
              <th className="py-3 px-3 font-bold">ব্রাশ নং</th>
              <th className="py-3 px-3 font-bold">
                <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={allFilteredSelected}
                    onChange={(e) => onToggleSelectAll(filteredBps, e.target.checked)}
                    className="w-4 h-4 accent-blue-700 rounded cursor-pointer"
                  />
                  <span>নাম (মার্ক)</span>
                </label>
              </th>
              <th className="py-3 px-3 font-bold">মোবাইল নং</th>
              <th className="py-3 px-3 font-bold">পদবী</th>
              <th className="py-3 px-3 font-bold">কর্মস্থল</th>
              <th className="py-3 px-3 font-bold">রক্ত</th>
              <th className="py-3 px-3 font-bold">স্থায়ী ঠিকানা (ইউনিয়ন)</th>
              <th className="py-3 px-3 font-bold text-right">অ্যাকশন</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-10 text-center text-slate-500 dark:text-slate-400">
                  নির্বাচিত ফিল্টারে কোনো সদস্য পাওয়া যায়নি।
                </td>
              </tr>
            ) : (
              filtered.map((m, idx) => {
                const isSelected = selectedBps.includes(m.bpNumber);
                return (
                  <tr
                    key={m.bpNumber}
                    className={
                      isSelected
                        ? 'bg-blue-50/90 dark:bg-blue-950/35'
                        : 'hover:bg-blue-50/70 dark:hover:bg-slate-800/50'
                    }
                  >
                    <td className="py-3 px-3 text-slate-700 dark:text-slate-300">{toBanglaDigits(idx + 1)}</td>
                    <td className="py-3 px-3 font-mono font-bold text-blue-900 dark:text-amber-300 whitespace-nowrap">
                      {m.bpNumber}
                    </td>
                    <td className="py-3 px-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">{m.brushNo || '-'}</td>
                    <td className="py-3 px-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => onToggleSelectBp(m.bpNumber)}
                          className="w-4 h-4 accent-blue-700 rounded cursor-pointer shrink-0"
                        />
                        <MemberAvatar key={m.photoDataUrl || m.bpNumber} photoDataUrl={m.photoDataUrl} nameBn={m.nameBn} />
                        <span>{m.nameBn}</span>
                      </label>
                    </td>
                    <td className="py-3 px-3 text-slate-700 dark:text-slate-300 whitespace-nowrap">{m.mobile}</td>
                    <td className="py-3 px-3 text-slate-800 dark:text-slate-200 whitespace-nowrap">{m.rank}</td>
                    <td className="py-3 px-3 text-slate-800 dark:text-slate-200">
                      <div className="font-medium">{m.mainUnit}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{m.unit}</div>
                    </td>
                    <td className="py-3 px-3 font-bold text-rose-700 dark:text-rose-400">{m.bloodGroup || '-'}</td>
                    <td className="py-3 px-3 text-slate-800 dark:text-slate-200">
                      <div className="font-semibold text-blue-900 dark:text-blue-300">{normalizeDumkiUnion(m.permUnion)}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">দুমকি, পটুয়াখালী</div>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onDownloadServerPdf([m.bpNumber], 'pims')}
                          title="সদস্যের PIMS PDF ডাউনলোড"
                          className="px-2 py-1.5 rounded-md bg-teal-700 hover:bg-teal-600 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>PDF</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onViewMember(m)}
                          className="px-2.5 py-1.5 rounded-md bg-blue-700 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>বিস্তারিত</span>
                        </button>
                        {isAdmin && (
                          <>
                            <button
                              type="button"
                              onClick={() => onEditMember(m)}
                              className="px-2.5 py-1.5 rounded-md bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>এডিট</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteMember(m.bpNumber)}
                              className="px-2.5 py-1.5 rounded-md bg-rose-700 hover:bg-rose-600 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
