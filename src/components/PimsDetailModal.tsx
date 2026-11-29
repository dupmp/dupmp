import { useEffect, useState } from 'react';
import { Printer, Shield, X } from 'lucide-react';
import { BRAND_LOGO_DATA_URL, type PoliceMember } from '../data/dupmpSeedData';
import { calcDurationText, calcRetirementDate, normalizeDumkiUnion } from '../utils/policeFormatters';

interface PimsDetailModalProps {
  member: PoliceMember;
  onClose: () => void;
  onDownloadPdf?: (member: PoliceMember) => void;
}

export function PimsDetailModal({ member, onClose, onDownloadPdf }: PimsDetailModalProps) {
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    setPhotoFailed(false);
  }, [member.photoDataUrl]);
  const permAddress = [
    member.permVillage ? `গ্রামঃ ${member.permVillage}` : '',
    `ইউনিয়নঃ ${normalizeDumkiUnion(member.permUnion)}`,
    `থানাঃ ${member.permThana}`,
    `জেলাঃ ${member.permDistrict}`
  ]
    .filter(Boolean)
    .join(', ');

  const presAddress = [
    member.presentUnion ? `ইউনিয়নঃ ${member.presentUnion}` : '',
    member.presentThana ? `থানাঃ ${member.presentThana}` : '',
    member.presentDistrict ? `জেলাঃ ${member.presentDistrict}` : ''
  ]
    .filter(Boolean)
    .join(', ');

  const rows: Array<[string, string, string, string]> = [
    ['নাম (বাংলা)', member.nameBn, 'নাম (ইংরেজি)', member.nameEn || '-'],
    ['পুলিশের আইডি (বিপি)', member.bpNumber, 'বর্তমান র‌্যাংক', member.rank],
    ['ব্রাশ নং', member.brushNo || '-', 'বর্তমান অবস্থা', member.accountStatus],
    ['বর্তমান কর্মস্থল', `${member.mainUnit} / ${member.unit}`, 'Sub-Unit', member.subUnit || '-'],
    ['চাকুরীতে যোগদান', member.recruitmentDate || '-', 'মোট চাকুরীর মেয়াদ', calcDurationText(member.recruitmentDate)],
    ['কর্মস্থলে যোগদান', member.unitJoinDate || '-', 'বর্তমান কর্মকাল', calcDurationText(member.unitJoinDate)],
    ['মোবাইল নম্বর', member.mobile, 'রক্তের গ্রুপ', member.bloodGroup || '-'],
    ['লিঙ্গ', member.gender, 'স্বাভাবিক অবসর (৫৯ বছর)', calcRetirementDate(member.dob) || '-']
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-50">
            <Shield className="w-5 h-5 text-blue-800 dark:text-amber-400" />
            <span>ব্যক্তিগত তথ্য বিবরণী (PIMS)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => (onDownloadPdf ? onDownloadPdf(member) : window.print())}
              className="px-3 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>প্রিন্ট / PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 dark:text-slate-300 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 max-h-[82vh] overflow-y-auto space-y-5">
          {/* Official Dossier Header */}
          <div className="flex items-center justify-between gap-4 pb-4 border-b-2 border-blue-900 dark:border-amber-500">
            <img
              src={BRAND_LOGO_DATA_URL}
              alt="DUPMP Logo"
              className="w-16 h-16 rounded-full object-cover border-2 border-amber-500 bg-white shrink-0"
            />
            <div className="text-center">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50">
                ব্যক্তিগত তথ্য বিবরণী (PIMS)
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-blue-900 dark:text-amber-300">
                Dumki Upzila Police Member Portal (DUPMP)
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                পটুয়াখালী জেলা পুলিশ · দুমকি উপজেলা
              </p>
            </div>
            <div className="w-16 h-20 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-[11px] text-slate-500 dark:text-slate-400 text-center overflow-hidden shrink-0">
              {member.photoDataUrl && !photoFailed ? (
                <img
                  src={member.photoDataUrl}
                  alt={member.nameBn}
                  onError={() => setPhotoFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="p-1">সদস্যের ছবি</span>
              )}
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
            <table className="w-full text-xs sm:text-sm border-collapse tabular-nums">
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {rows.map(([l1, v1, l2, v2]) => (
                  <tr key={l1}>
                    <td className="py-2.5 px-3 font-bold bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-blue-300 w-[20%] border-r border-slate-200 dark:border-slate-700">
                      {l1}
                    </td>
                    <td className="py-2.5 px-3 text-slate-900 dark:text-slate-100 w-[30%] border-r border-slate-200 dark:border-slate-700 font-medium">
                      {v1}
                    </td>
                    <td className="py-2.5 px-3 font-bold bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-blue-300 w-[20%] border-r border-slate-200 dark:border-slate-700">
                      {l2}
                    </td>
                    <td className="py-2.5 px-3 text-slate-900 dark:text-slate-100 w-[30%] font-medium">
                      {v2}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td className="py-2.5 px-3 font-bold bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-blue-300 border-r border-slate-200 dark:border-slate-700">
                    স্থায়ী ঠিকানা
                  </td>
                  <td colSpan={3} className="py-2.5 px-3 text-slate-900 dark:text-slate-100 font-semibold">
                    {permAddress}
                  </td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-bold bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-blue-300 border-r border-slate-200 dark:border-slate-700">
                    বর্তমান ঠিকানা
                  </td>
                  <td colSpan={3} className="py-2.5 px-3 text-slate-900 dark:text-slate-100">
                    {presAddress || '-'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {member.education && member.education.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs sm:text-sm font-bold text-blue-900 dark:text-amber-300">শিক্ষাগত যোগ্যতা</h4>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                      <th className="py-2 px-3 text-left font-bold">ডিগ্রী</th>
                      <th className="py-2 px-3 text-left font-bold">বিষয়/বিভাগ</th>
                      <th className="py-2 px-3 text-left font-bold">প্রতিষ্ঠান</th>
                      <th className="py-2 px-3 text-left font-bold">বোর্ড</th>
                      <th className="py-2 px-3 text-left font-bold">পাশের সন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {member.education.map((ed, idx) => (
                      <tr key={idx}>
                        <td className="py-2 px-3">{ed.degree || '-'}</td>
                        <td className="py-2 px-3">{ed.subject || '-'}</td>
                        <td className="py-2 px-3">{ed.institute || '-'}</td>
                        <td className="py-2 px-3">{ed.board || '-'}</td>
                        <td className="py-2 px-3">{ed.year || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {member.family && member.family.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs sm:text-sm font-bold text-blue-900 dark:text-amber-300">পারিবারিক তথ্য</h4>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                      <th className="py-2 px-3 text-left font-bold">সম্পর্ক</th>
                      <th className="py-2 px-3 text-left font-bold">নাম</th>
                      <th className="py-2 px-3 text-left font-bold">NID</th>
                      <th className="py-2 px-3 text-left font-bold">পেশা</th>
                      <th className="py-2 px-3 text-left font-bold">রক্ত</th>
                      <th className="py-2 px-3 text-left font-bold">মোবাইল</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {member.family.map((fm, idx) => (
                      <tr key={idx}>
                        <td className="py-2 px-3">{fm.relation || '-'}</td>
                        <td className="py-2 px-3">{fm.name || '-'}</td>
                        <td className="py-2 px-3">{fm.nid || '-'}</td>
                        <td className="py-2 px-3">{fm.occupation || '-'}</td>
                        <td className="py-2 px-3">{fm.blood || '-'}</td>
                        <td className="py-2 px-3">{fm.mobile || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {member.training && member.training.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs sm:text-sm font-bold text-blue-900 dark:text-amber-300">প্রশিক্ষণ তথ্য</h4>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                      <th className="py-2 px-3 text-left font-bold">ধরন</th>
                      <th className="py-2 px-3 text-left font-bold">প্রশিক্ষণের নাম</th>
                      <th className="py-2 px-3 text-left font-bold">প্রতিষ্ঠান</th>
                      <th className="py-2 px-3 text-left font-bold">সময়কাল</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {member.training.map((tr, idx) => (
                      <tr key={idx}>
                        <td className="py-2 px-3">{tr.type || '-'}</td>
                        <td className="py-2 px-3">{tr.name || '-'}</td>
                        <td className="py-2 px-3">{tr.institute || '-'}</td>
                        <td className="py-2 px-3">{[tr.start, tr.end].filter(Boolean).join(' → ') || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {member.experience && member.experience.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs sm:text-sm font-bold text-blue-900 dark:text-amber-300">পূর্ব অভিজ্ঞতা</h4>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                      <th className="py-2 px-3 text-left font-bold">বিষয়</th>
                      <th className="py-2 px-3 text-left font-bold">প্রতিষ্ঠান</th>
                      <th className="py-2 px-3 text-left font-bold">দেশ</th>
                      <th className="py-2 px-3 text-left font-bold">সময়কাল</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {member.experience.map((ex, idx) => (
                      <tr key={idx}>
                        <td className="py-2 px-3">{ex.subject || '-'}</td>
                        <td className="py-2 px-3">{ex.institute || '-'}</td>
                        <td className="py-2 px-3">{ex.country || '-'}</td>
                        <td className="py-2 px-3">{[ex.start, ex.end].filter(Boolean).join(' → ') || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
