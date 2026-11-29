import { useState, type ChangeEvent } from 'react';
import { AlertCircle, CheckCircle2, FileSpreadsheet, Upload, X } from 'lucide-react';
import {
  DUMKI_UNIONS,
  type EducationItem,
  type ExperienceItem,
  type FamilyItem,
  type PoliceMember,
  type TrainingItem
} from '../data/dupmpSeedData';
import { normalizeDumkiUnion, toBanglaDigits, toEnglishDigits } from '../utils/policeFormatters';

interface SheetCsvImportModalProps {
  onClose: () => void;
  onImportMembers: (members: PoliceMember[]) => Promise<void>;
}

function parseCsvRows(text: string): string[][] {
  const cleanText = text.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  // Detect tab-delimited if first line has tabs and no commas
  const firstLine = cleanText.split(/\r?\n/)[0] || '';
  const delimiter = firstLine.includes('\t') && !firstLine.includes(',') ? '\t' : ',';

  for (let i = 0; i < cleanText.length; i += 1) {
    const ch = cleanText[i];
    const next = cleanText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell);
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
      cell = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell);
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== '')) rows.push(row);
  return rows;
}

function unwrapFormulaCell(raw: string): string {
  const s = String(raw || '').trim();
  const m = s.match(/^="?(.*?)"?$/);
  return m ? m[1].trim() : s;
}

function parseJsonArraySafe<T>(raw: string): T[] {
  const s = String(raw || '').trim();
  if (!s || s === '-' || s === '[]') return [];
  try {
    const parsed = JSON.parse(s);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function normalizeHeaderKey(h: string): string {
  return String(h || '')
    .trim()
    .toLowerCase()
    .replace(/[\s_\-()।:]+/g, '');
}

const HEADER_ALIASES: Record<string, string> = {
  bpnumber: 'bpNumber',
  bpno: 'bpNumber',
  bp: 'bpNumber',
  বপিনং: 'bpNumber',
  বিপিনং: 'bpNumber',
  বিপিনং১০ডিজিট: 'bpNumber',
  বিপিনম্বর: 'bpNumber',
  brushno: 'brushNo',
  ব্রাশনং: 'brushNo',
  namebn: 'nameBn',
  নামবাংলা: 'nameBn',
  নামবাংলায়: 'nameBn',
  নাম: 'nameBn',
  nameen: 'nameEn',
  নামইংরেজি: 'nameEn',
  rank: 'rank',
  পদবী: 'rank',
  পদবি: 'rank',
  র‌্যাংক: 'rank',
  র্যাংক: 'rank',
  designation: 'designation',
  mainunit: 'mainUnit',
  মূলইউনিট: 'mainUnit',
  unit: 'unit',
  কর্মস্থল: 'unit',
  বর্তমানকর্মস্থল: 'unit',
  subunit: 'subUnit',
  সাবইউনিট: 'subUnit',
  mobile: 'mobile',
  মোবাইল: 'mobile',
  মোবাইলনং: 'mobile',
  মোবাইলনম্বর: 'mobile',
  gender: 'gender',
  লিঙ্গ: 'gender',
  bloodgroup: 'bloodGroup',
  রক্ত: 'bloodGroup',
  রক্তেরগ্রুপ: 'bloodGroup',
  permunion: 'permUnion',
  স্থায়ীইউনিয়ন: 'permUnion',
  ইউনিয়ন: 'permUnion',
  permthana: 'permThana',
  স্থায়ীথানা: 'permThana',
  permdistrict: 'permDistrict',
  স্থায়ীজেলা: 'permDistrict',
  permvillage: 'permVillage',
  স্থায়ীগ্রাম: 'permVillage',
  presentdistrict: 'presentDistrict',
  বর্তমানজেলা: 'presentDistrict',
  presentthana: 'presentThana',
  বর্তমানথানা: 'presentThana',
  presentunion: 'presentUnion',
  বর্তমানইউনিয়ন: 'presentUnion',
  recruitmentdate: 'recruitmentDate',
  চাকুরীতেযোগদান: 'recruitmentDate',
  unitjoindate: 'unitJoinDate',
  কর্মস্থলেযোগদান: 'unitJoinDate',
  dob: 'dob',
  জন্মতারিখ: 'dob',
  nid: 'nid',
  nidno: 'nid',
  জাতীয়পরিচয়পত্র: 'nid',
  fathername: 'fatherName',
  পিতারনাম: 'fatherName',
  mothername: 'motherName',
  মাতারনাম: 'motherName',
  accountstatus: 'accountStatus',
  অবস্থা: 'accountStatus',
  photofileid: 'photoFileId',
  photodataurl: 'photoDataUrl',
  photourl: 'photoUrl',
  photo: 'photoUrl',
  ছবি: 'photoUrl',
  educationjson: 'educationJson',
  familyjson: 'familyJson',
  trainingjson: 'trainingJson',
  experiencejson: 'experienceJson'
};

function resolveImportedPhotoUrl(photoDataUrl?: string, photoUrl?: string, photoFileId?: string): string | undefined {
  const candidates = [photoDataUrl, photoUrl, photoFileId]
    .map((v) => String(v || '').trim())
    .filter((v) => v && v !== '-' && v.toLowerCase() !== 'null');
  for (const raw of candidates) {
    if (raw.startsWith('data:image/')) {
      return raw;
    }
    if (/^https?:\/\//i.test(raw)) {
      const idFromUrl = raw.match(/[?&]id=([a-zA-Z0-9_-]+)/)?.[1] || raw.match(/\/d\/([a-zA-Z0-9_-]+)/)?.[1];
      if (idFromUrl && raw.includes('drive.google.com')) {
        return `https://drive.google.com/thumbnail?id=${encodeURIComponent(idFromUrl)}&sz=w400`;
      }
      return raw;
    }
    if (/^[a-zA-Z0-9_-]{15,}$/.test(raw)) {
      return `https://drive.google.com/thumbnail?id=${encodeURIComponent(raw)}&sz=w400`;
    }
  }
  return undefined;
}

export function SheetCsvImportModal({ onClose, onImportMembers }: SheetCsvImportModalProps) {
  const [parsedMembers, setParsedMembers] = useState<PoliceMember[]>([]);
  const [skippedRows, setSkippedRows] = useState<number>(0);
  const [fileName, setFileName] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [importing, setImporting] = useState<boolean>(false);

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setErrorMsg('');
    setParsedMembers([]);
    setSkippedRows(0);
    if (!file) return;
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      const rows = parseCsvRows(content);
      if (rows.length < 2) {
        setErrorMsg('CSV ফাইলে হেডার এবং কমপক্ষে ১টি সদস্যের সারি থাকতে হবে।');
        return;
      }

      const rawHeaders = rows[0];
      const colFieldMap = rawHeaders.map((h) => HEADER_ALIASES[normalizeHeaderKey(h)] || '');
      if (!colFieldMap.includes('bpNumber') || !colFieldMap.includes('nameBn')) {
        setErrorMsg(
          'কলাম হেডার শনাক্ত হয়নি — Google Sheet থেকে File → Download → CSV (.csv) করে আপলোড করুন (বিপি নং ও নাম কলাম থাকতে হবে)।'
        );
        return;
      }

      const membersOut: PoliceMember[] = [];
      let skipped = 0;

      for (let r = 1; r < rows.length; r += 1) {
        const rawRow = rows[r];
        const rec: Record<string, string> = {};
        for (let c = 0; c < colFieldMap.length; c += 1) {
          const field = colFieldMap[c];
          if (field) {
            rec[field] = unwrapFormulaCell(rawRow[c] || '');
          }
        }

        const bpDigits = toEnglishDigits(rec.bpNumber || '').replace(/\D/g, '');
        if (!bpDigits) {
          skipped += 1;
          continue;
        }
        const bpPadded = bpDigits.length < 10 ? bpDigits.padStart(10, '0') : bpDigits.slice(0, 10);
        if (!/^\d{10}$/.test(bpPadded) || !rec.nameBn) {
          skipped += 1;
          continue;
        }

        const rawGender = (rec.gender || '').trim();
        const gender: 'পুরুষ' | 'মহিলা' =
          rawGender.includes('মহিলা') || rawGender.includes('নারী') || rawGender.toLowerCase() === 'female'
            ? 'মহিলা'
            : 'পুরুষ';

        const validStatuses: Array<PoliceMember['accountStatus']> = [
          'চাকুরীরত',
          'পিআরএল',
          'অবসরপ্রাপ্ত',
          'সাময়িক বরখাস্ত'
        ];
        const statusCandidate = (rec.accountStatus || 'চাকুরীরত').trim() as PoliceMember['accountStatus'];
        const accountStatus = validStatuses.includes(statusCandidate) ? statusCandidate : 'চাকুরীরত';

        const rawMob = toEnglishDigits(rec.mobile || '').trim();
        const mobileVal = rawMob.length >= 6 ? rawMob : '01700000000';

        membersOut.push({
          bpNumber: bpPadded,
          brushNo: rec.brushNo || '-',
          nameBn: rec.nameBn,
          nameEn: rec.nameEn || '',
          rank: rec.rank || 'কনস্টেবল',
          designation: rec.designation || rec.rank || 'কনস্টেবল',
          mainUnit: rec.mainUnit || 'জেলা পুলিশ, পটুয়াখালী',
          unit: rec.unit || 'দুমকি থানা',
          subUnit: rec.subUnit || '',
          mobile: mobileVal,
          gender,
          bloodGroup: rec.bloodGroup || '',
          permUnion: normalizeDumkiUnion(rec.permUnion || '') || DUMKI_UNIONS[0],
          permThana: rec.permThana || 'দুমকি',
          permDistrict: rec.permDistrict || 'পটুয়াখালী',
          permVillage: rec.permVillage || '',
          presentDistrict: rec.presentDistrict || '',
          presentThana: rec.presentThana || '',
          presentUnion: rec.presentUnion || '',
          recruitmentDate: rec.recruitmentDate || '',
          unitJoinDate: rec.unitJoinDate || '',
          dob: rec.dob || '',
          nid: rec.nid || '',
          fatherName: rec.fatherName || '',
          motherName: rec.motherName || '',
          accountStatus,
          photoDataUrl: resolveImportedPhotoUrl(rec.photoDataUrl, rec.photoUrl, rec.photoFileId),
          education: parseJsonArraySafe<EducationItem>(rec.educationJson || ''),
          family: parseJsonArraySafe<FamilyItem>(rec.familyJson || ''),
          training: parseJsonArraySafe<TrainingItem>(rec.trainingJson || ''),
          experience: parseJsonArraySafe<ExperienceItem>(rec.experienceJson || '')
        });
      }

      if (membersOut.length === 0) {
        setErrorMsg('ফাইলে বৈধ ১০-ডিজিট বিপি নম্বরসহ কোনো সদস্য পাওয়া যায়নি।');
        return;
      }

      setParsedMembers(membersOut);
      setSkippedRows(skipped);
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleConfirmImport = async () => {
    if (parsedMembers.length === 0 || importing) return;
    setImporting(true);
    setErrorMsg('');
    try {
      await onImportMembers(parsedMembers);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'ইমপোর্ট করতে সমস্যা হয়েছে।');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-3xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileSpreadsheet className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <div>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50">
                Google Sheet / Excel (CSV) থেকে এক ক্লিকে ইমপোর্ট
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                আগের Google Sheet → File → Download → CSV করে আপলোড করলেই ১৫+ সদস্য Firebase-এ চলে আসবে (শুরুতে ০ থাকলে অটো ঠিক হবে)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <label className="block rounded-xl border-2 border-dashed border-blue-300 dark:border-blue-700 bg-blue-50/50 dark:bg-slate-800/60 p-6 text-center cursor-pointer hover:border-blue-500 transition-colors">
            <Upload className="w-8 h-8 text-blue-700 dark:text-amber-400 mx-auto mb-2" />
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {fileName ? `নির্বাচিত ফাইল: ${fileName}` : 'এখানে ক্লিক করে .csv ফাইল নির্বাচন করুন'}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              সাপোর্টেড: Google Sheets CSV, Excel UTF-8 CSV (সর্বোচ্চ ১০ ডিজিট বিপি নং অটো ০-প্যাড হবে)
            </div>
            <input
              type="file"
              accept=".csv,.tsv,text/csv"
              onChange={handleFileSelect}
              className="hidden"
            />
          </label>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-700 text-xs sm:text-sm font-semibold text-rose-800 dark:text-rose-200 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {parsedMembers.length > 0 && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 text-xs sm:text-sm font-semibold text-emerald-900 dark:text-emerald-200 flex items-center justify-between">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  মোট {toBanglaDigits(parsedMembers.length)} জন বৈধ সদস্য শনাক্ত হয়েছে
                  {skippedRows > 0 ? ` (${toBanglaDigits(skippedRows)} সারি স্কিপড)` : ''}
                </span>
              </div>

              <div className="max-h-60 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100 dark:bg-slate-800 sticky top-0">
                    <tr>
                      <th className="py-2 px-3 font-bold">বিপি নং (১০ ডিজিট)</th>
                      <th className="py-2 px-3 font-bold">নাম (বাংলা)</th>
                      <th className="py-2 px-3 font-bold">পদবী</th>
                      <th className="py-2 px-3 font-bold">কর্মস্থল</th>
                      <th className="py-2 px-3 font-bold">স্থায়ী ইউনিয়ন</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {parsedMembers.map((m) => (
                      <tr key={m.bpNumber}>
                        <td className="py-2 px-3 font-mono font-bold text-blue-900 dark:text-amber-300">
                          {m.bpNumber}
                        </td>
                        <td className="py-2 px-3 font-semibold">{m.nameBn}</td>
                        <td className="py-2 px-3">{m.rank}</td>
                        <td className="py-2 px-3">{m.mainUnit}</td>
                        <td className="py-2 px-3">{m.permUnion}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="button"
              disabled={parsedMembers.length === 0 || importing}
              onClick={handleConfirmImport}
              className="px-4 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>
                {importing
                  ? 'Firebase-এ সংরক্ষণ হচ্ছে...'
                  : `${toBanglaDigits(parsedMembers.length)} জনকে Firebase-এ সংযুক্ত করুন`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
