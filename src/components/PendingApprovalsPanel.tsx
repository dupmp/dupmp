import { useState } from 'react';
import { CheckCircle2, CheckSquare, Clock, FileEdit, ShieldCheck, Trash2, UserCheck, XCircle } from 'lucide-react';
import type { PendingChangeRequest, PendingRegistration } from '../data/dupmpSeedData';
import { normalizeDumkiUnion, toBanglaDigits } from '../utils/policeFormatters';

const FIELD_LABELS_BN: Record<string, string> = {
  Name_BN: 'নাম (বাংলা)',
  Name_EN: 'নাম (ইংরেজি)',
  Rank: 'বর্তমান পদবী / র‌্যাংক',
  Designation: 'কর্মরত পদ',
  Brush_No: 'ব্রাশ নং',
  Main_Unit: 'মূল ইউনিট (Main Unit)',
  Unit: 'বর্তমান কর্মস্থল / ইউনিট',
  Sub_Unit: 'সাব-ইউনিট (Sub-Unit)',
  Account_Status: 'চাকুরীর অবস্থা',
  Mobile: 'মোবাইল নম্বর',
  Emergency_Contact: 'জরুরি যোগাযোগ',
  Blood_Group: 'রক্তের গ্রুপ',
  Gender: 'লিঙ্গ',
  Present_District: 'বর্তমান জেলা',
  Present_Thana: 'বর্তমান থানা',
  Present_Union: 'বর্তমান ইউনিয়ন / পৌরসভা',
  Perm_Union: 'স্থায়ী ইউনিয়ন (দুমকি)',
  Education_JSON: 'শিক্ষাগত যোগ্যতা',
  Family_JSON: 'পারিবারিক তথ্য',
  Training_JSON: 'প্রশিক্ষণ তথ্য',
  Experience_JSON: 'পূর্ব অভিজ্ঞতা',
  education: 'শিক্ষাগত যোগ্যতা',
  family: 'পারিবারিক তথ্য',
  training: 'প্রশিক্ষণ তথ্য',
  experience: 'পূর্ব অভিজ্ঞতা'
};

function resolveStructuredValue(raw: unknown): unknown {
  if (raw === null || raw === undefined) return null;
  if (typeof raw === 'object') return raw;
  const s = String(raw).trim();
  if (!s) return null;
  if ((s.startsWith('[') && s.endsWith(']')) || (s.startsWith('{') && s.endsWith('}'))) {
    try {
      return JSON.parse(s);
    } catch {
      return null;
    }
  }
  return null;
}

function isEmptyChangeVal(raw: unknown): boolean {
  if (raw === null || raw === undefined) return true;
  if (Array.isArray(raw)) return raw.length === 0;
  if (typeof raw === 'object') return Object.keys(raw as object).length === 0;
  if (!String(raw).trim()) return true;
  const parsed = resolveStructuredValue(raw);
  if (Array.isArray(parsed)) return parsed.length === 0;
  if (parsed && typeof parsed === 'object') return Object.keys(parsed).length === 0;
  return false;
}

function formatReadableChangeValue(key: string, rawVal: unknown): string[] {
  if (isEmptyChangeVal(rawVal)) return ['(খালি)'];
  const parsed = resolveStructuredValue(rawVal);
  if (Array.isArray(parsed)) {
    return parsed.map((item, idx) => {
      const no = `${toBanglaDigits(idx + 1)}) `;
      if ((key === 'Education_JSON' || key === 'education') && item && typeof item === 'object') {
        const rec = item as Record<string, string>;
        return (
          no +
          ([
            rec.degree ? `ডিগ্রী: ${rec.degree}` : '',
            rec.subject ? `বিষয়: ${rec.subject}` : '',
            rec.institute ? `প্রতিষ্ঠান: ${rec.institute}` : '',
            rec.board ? `বোর্ড: ${rec.board}` : '',
            rec.year ? `সন: ${rec.year}` : ''
          ]
            .filter(Boolean)
            .join(' · ') || '-')
        );
      }
      if ((key === 'Family_JSON' || key === 'family') && item && typeof item === 'object') {
        const rec = item as Record<string, string>;
        return (
          no +
          ([
            rec.relation ? `সম্পর্ক: ${rec.relation}` : '',
            rec.name ? `নাম: ${rec.name}` : '',
            rec.occupation ? `পেশা: ${rec.occupation}` : '',
            rec.blood ? `রক্ত: ${rec.blood}` : '',
            rec.mobile ? `মোবাইল: ${rec.mobile}` : ''
          ]
            .filter(Boolean)
            .join(' · ') || '-')
        );
      }
      if ((key === 'Training_JSON' || key === 'training') && item && typeof item === 'object') {
        const rec = item as Record<string, string>;
        return (
          no +
          ([
            rec.type ? `[${rec.type}]` : '',
            rec.name || '',
            rec.institute ? `প্রতিষ্ঠান: ${rec.institute}` : ''
          ]
            .filter(Boolean)
            .join(' · ') || '-')
        );
      }
      if (item && typeof item === 'object') {
        const rec = item as Record<string, string>;
        return (
          no +
          Object.keys(rec)
            .map((k) => `${FIELD_LABELS_BN[k] || k}: ${rec[k] || '-'}`)
            .join(' · ')
        );
      }
      return no + String(item);
    });
  }
  if (parsed && typeof parsed === 'object') {
    const rec = parsed as Record<string, string>;
    return Object.keys(rec).map((k) => `${FIELD_LABELS_BN[k] || k}: ${rec[k] || '-'}`);
  }
  return [String(rawVal)];
}

interface PendingApprovalsPanelProps {
  pendingList: PendingRegistration[];
  pendingChanges: PendingChangeRequest[];
  isAdmin?: boolean;
  onApproveOne: (requestId: string) => void;
  onRejectOne: (requestId: string) => void;
  onBulkApprove: (requestIds: string[]) => void;
  onBulkReject: (requestIds: string[]) => void;
  onApproveChange: (requestId: string) => void;
  onRejectChange: (requestId: string) => void;
}

export function PendingApprovalsPanel({
  pendingList,
  pendingChanges,
  isAdmin = true,
  onApproveOne,
  onRejectOne,
  onBulkApprove,
  onBulkReject,
  onApproveChange,
  onRejectChange
}: PendingApprovalsPanelProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const visibleIds = pendingList.map((p) => p.requestId);
  const activeSelected = selectedIds.filter((id) => visibleIds.includes(id));
  const allSelected = pendingList.length > 0 && activeSelected.length === pendingList.length;

  const toggleOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleAll = (checked: boolean) => {
    setSelectedIds(checked ? visibleIds : []);
  };

  return (
    <div className="space-y-6">
      {/* Section 1: Pending New Registrations */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              <span>১. অপেক্ষমাণ নতুন নিবন্ধন ও অনুমোদন</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              আবেদনকারীর নামের পাশে মার্ক করে একসাথে অনুমোদন অথবা বাতিল করুন · শুরুতে <code className="font-mono font-bold">0</code> থাকা বিপি নম্বর অক্ষত থাকবে
            </p>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-xs font-bold text-amber-900 dark:text-amber-300 inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>মোট অপেক্ষমাণ: {toBanglaDigits(pendingList.length)} জন</span>
          </div>
        </div>

        {pendingList.length > 0 && isAdmin && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-blue-200 dark:border-slate-700">
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => toggleAll(e.target.checked)}
                  className="w-4 h-4 accent-blue-700 rounded cursor-pointer"
                />
                <span>সব আবেদন মার্ক করুন</span>
              </label>
              <span className="text-xs font-bold text-blue-900 dark:text-amber-300 inline-flex items-center gap-1">
                <CheckSquare className="w-3.5 h-3.5" />
                মার্ককৃত: {toBanglaDigits(activeSelected.length)} / {toBanglaDigits(pendingList.length)} জন
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={activeSelected.length === 0}
                onClick={() => {
                  onBulkApprove(activeSelected);
                  setSelectedIds([]);
                }}
                className="px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>মার্ক করা আবেদন অনুমোদন করুন ({toBanglaDigits(activeSelected.length)})</span>
              </button>
              <button
                type="button"
                disabled={activeSelected.length === 0}
                onClick={() => {
                  onBulkReject(activeSelected);
                  setSelectedIds([]);
                }}
                className="px-3.5 py-2 rounded-lg bg-rose-700 hover:bg-rose-600 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>মার্ক করা বাতিল করুন</span>
              </button>
            </div>
          </div>
        )}

        {pendingList.length === 0 ? (
          <div className="py-10 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30">
            <ShieldCheck className="w-9 h-9 text-emerald-600 dark:text-emerald-400 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
              বর্তমানে কোনো অপেক্ষমাণ নিবন্ধন আবেদন নেই।
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingList.map((item) => {
              const m = item.member;
              const checked = activeSelected.includes(item.requestId);
              return (
                <div
                  key={item.requestId}
                  className={`p-4 rounded-xl border transition-colors ${
                    checked
                      ? 'bg-blue-50/70 dark:bg-blue-950/30 border-blue-500 dark:border-amber-500'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <label className="flex items-start gap-3 cursor-pointer flex-1">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleOne(item.requestId)}
                        className="w-4 h-4 mt-1 accent-blue-700 rounded cursor-pointer shrink-0"
                      />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-50">
                            {m.nameBn}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-900 dark:text-amber-300 font-mono text-xs font-bold">
                            BP: {m.bpNumber}
                          </span>
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            · {m.rank}
                          </span>
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-300">
                          কর্মস্থল: <strong>{m.mainUnit}</strong> → {m.unit} · মোবাইল: {m.mobile}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          স্থায়ী ইউনিয়ন: <strong className="text-blue-900 dark:text-blue-300">{normalizeDumkiUnion(m.permUnion)}</strong> · আবেদন সময়: {item.requestedAt}
                        </div>
                      </div>
                    </label>

                    <div className="flex items-center gap-2 shrink-0 pl-7 sm:pl-0">
                      {isAdmin ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              onApproveOne(item.requestId);
                              setSelectedIds((prev) => prev.filter((x) => x !== item.requestId));
                            }}
                            className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>অনুমোদন</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onRejectOne(item.requestId);
                              setSelectedIds((prev) => prev.filter((x) => x !== item.requestId));
                            }}
                            className="px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>বাতিল</span>
                          </button>
                        </>
                      ) : (
                        <span className="px-3 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 text-xs font-bold">
                          এডমিন অনুমোদনের অপেক্ষায়
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Member Profile Change Requests (Human-Readable Bangla Diff — Zero Raw JSON) */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <FileEdit className="w-5 h-5 text-blue-800 dark:text-amber-400" />
              <span>২. সদস্য তথ্য পরিবর্তন ও বদলি আবেদন ({toBanglaDigits(pendingChanges.length)})</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              সদস্যদের পাঠানো পরিবর্তনসমূহ সহজ বাংলায় প্রদর্শিত হচ্ছে (কোনো কাঁচা JSON কোড নয়)
            </p>
          </div>
        </div>

        {pendingChanges.length === 0 ? (
          <div className="py-8 text-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              বর্তমানে কোনো অপেক্ষমাণ তথ্য পরিবর্তন আবেদন নেই।
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingChanges.map((chg) => {
              const keys = Object.keys(chg.after).filter(
                (k) => !(isEmptyChangeVal(chg.before[k] || '') && isEmptyChangeVal(chg.after[k] || ''))
              );
              return (
                <div
                  key={chg.requestId}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm sm:text-base text-slate-900 dark:text-slate-50">
                          {chg.summaryTitle}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-900 dark:text-amber-300 font-mono text-xs font-bold">
                          BP: {chg.bpNumber}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        কারণ: {chg.reason || 'তথ্য হালনাগাদ'} · সময়: {chg.requestedAt}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isAdmin ? (
                        <>
                          <button
                            type="button"
                            onClick={() => onApproveChange(chg.requestId)}
                            className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>অনুমোদন</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRejectChange(chg.requestId)}
                            className="px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>বাতিল</span>
                          </button>
                        </>
                      ) : (
                        <span className="px-3 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 text-xs font-bold">
                          এডমিন অনুমোদনের অপেক্ষায়
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    {keys.map((k) => {
                      const label = FIELD_LABELS_BN[k] || k;
                      const oldLines = formatReadableChangeValue(k, chg.before[k] || '');
                      const newLines = formatReadableChangeValue(k, chg.after[k] || '');
                      return (
                        <div
                          key={k}
                          className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs space-y-1"
                        >
                          <div className="font-bold text-blue-900 dark:text-amber-300">{label}:</div>
                          <div className="text-rose-700 dark:text-rose-400 space-y-0.5">
                            <span className="font-semibold">পূর্বের তথ্য: </span>
                            {oldLines.length === 1 ? (
                              <span>{oldLines[0]}</span>
                            ) : (
                              oldLines.map((line, idx) => (
                                <div key={idx} className="pl-3">{line}</div>
                              ))
                            )}
                          </div>
                          <div className="text-emerald-700 dark:text-emerald-400 font-semibold space-y-0.5">
                            <span>নতুন তথ্য: </span>
                            {newLines.length === 1 ? (
                              <span>{newLines[0]}</span>
                            ) : (
                              newLines.map((line, idx) => (
                                <div key={idx} className="pl-3">{line}</div>
                              ))
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
