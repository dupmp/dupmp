import { useState, type ChangeEvent, type FormEvent } from 'react';
import { AlertCircle, Camera, CheckCircle2, Plus, Save, Trash2, X } from 'lucide-react';
import {
  BLOOD_GROUPS,
  DUMKI_UNIONS,
  MAX_PHOTO_BYTES,
  POLICE_RANKS,
  UNITS_BY_MAIN_UNIT,
  type EducationItem,
  type ExperienceItem,
  type FamilyItem,
  type PoliceMember,
  type TrainingItem
} from '../data/dupmpSeedData';
import {
  calcDurationText,
  calcRetirementDate,
  normalizeDumkiUnion,
  toBanglaDigits,
  toEnglishDigits,
  validateTenDigitBp
} from '../utils/policeFormatters';

interface MemberEntryModalProps {
  initialMember: PoliceMember | null;
  existingBpNumbers: string[];
  onClose: () => void;
  onSave: (member: PoliceMember, isEdit: boolean) => void;
}

type ModalTab = 0 | 1 | 2 | 3;

export function MemberEntryModal({
  initialMember,
  existingBpNumbers,
  onClose,
  onSave
}: MemberEntryModalProps) {
  const isEdit = Boolean(initialMember);
  const mainUnits = Object.keys(UNITS_BY_MAIN_UNIT);

  const [tab, setTab] = useState<ModalTab>(0);
  const [bpRaw, setBpRaw] = useState(initialMember?.bpNumber || '');
  const [bpWarning, setBpWarning] = useState('');
  const [nameBn, setNameBn] = useState(initialMember?.nameBn || '');
  const [nameEn, setNameEn] = useState(initialMember?.nameEn || '');
  const [rank, setRank] = useState(initialMember?.rank || 'কনস্টেবল');
  const [brushNo, setBrushNo] = useState(initialMember?.brushNo || '');
  const [mainUnit, setMainUnit] = useState(initialMember?.mainUnit || mainUnits[0]);
  const [unit, setUnit] = useState(initialMember?.unit || UNITS_BY_MAIN_UNIT[mainUnits[0]][0]);
  const [subUnit, setSubUnit] = useState(initialMember?.subUnit || '');
  const [mobile, setMobile] = useState(initialMember?.mobile || '');
  const [gender, setGender] = useState<'পুরুষ' | 'মহিলা'>(initialMember?.gender || 'পুরুষ');
  const [bloodGroup, setBloodGroup] = useState(initialMember?.bloodGroup || 'O+');
  const [permUnion, setPermUnion] = useState(
    normalizeDumkiUnion(initialMember?.permUnion || '') || DUMKI_UNIONS[0]
  );
  const [permVillage, setPermVillage] = useState(initialMember?.permVillage || '');
  const [presentDistrict, setPresentDistrict] = useState(initialMember?.presentDistrict || 'পটুয়াখালী');
  const [presentThana, setPresentThana] = useState(initialMember?.presentThana || 'দুমকি');
  const [recruitmentDate, setRecruitmentDate] = useState(initialMember?.recruitmentDate || '2020-01-15');
  const [unitJoinDate, setUnitJoinDate] = useState(initialMember?.unitJoinDate || '2023-06-01');
  const [dob, setDob] = useState(initialMember?.dob || '1995-05-10');
  const [fatherName, setFatherName] = useState(initialMember?.fatherName || '');
  const [motherName, setMotherName] = useState(initialMember?.motherName || '');
  const [nid, setNid] = useState(initialMember?.nid || '');
  const [photoDataUrl, setPhotoDataUrl] = useState(initialMember?.photoDataUrl || '');
  const [photoError, setPhotoError] = useState('');
  const [photoInfo, setPhotoInfo] = useState('');

  const [education, setEducation] = useState<EducationItem[]>(initialMember?.education || []);
  const [family, setFamily] = useState<FamilyItem[]>(initialMember?.family || []);
  const [training, setTraining] = useState<TrainingItem[]>(initialMember?.training || []);
  const [experience, setExperience] = useState<ExperienceItem[]>(initialMember?.experience || []);

  const [formError, setFormError] = useState('');

  const bpCheck = validateTenDigitBp(bpRaw);

  const handleBpChange = (val: string) => {
    const converted = toEnglishDigits(val);
    if (/bp/i.test(converted)) {
      setBpWarning('সতর্কতা: বিপি নম্বরের সামনে "BP" লেখা যাবে না — শুধুমাত্র ১০ ডিজিটের ইংরেজি সংখ্যা দিন।');
    } else if (/[^\d]/.test(converted)) {
      setBpWarning('শুধুমাত্র ইংরেজি সংখ্যা (0-9) গ্রহণযোগ্য।');
    } else {
      setBpWarning('');
    }
    const digitsOnly = converted.replace(/\D/g, '').slice(0, 10);
    setBpRaw(digitsOnly);
    setFormError('');
  };

  const handleMainUnitChange = (nextMain: string) => {
    setMainUnit(nextMain);
    const units = UNITS_BY_MAIN_UNIT[nextMain] || [];
    setUnit(units[0] || '');
  };

  const compressImageToDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('ছবি পড়া যায়নি।'));
      reader.onload = () => {
        const rawUrl = String(reader.result || '');
        if (file.size <= 350 * 1024) {
          resolve(rawUrl);
          return;
        }
        const img = new Image();
        img.onerror = () => reject(new Error('ছবি প্রসেস করা যায়নি।'));
        img.onload = () => {
          const maxDim = 720;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          let quality = 0.82;
          let out = canvas.toDataURL('image/jpeg', quality);
          while (out.length > 650000 && quality > 0.4) {
            quality -= 0.12;
            out = canvas.toDataURL('image/jpeg', quality);
          }
          resolve(out);
        };
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    });

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setPhotoError('');
    setPhotoInfo('');
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('শুধুমাত্র ছবির ফাইল (JPG/PNG) আপলোড করুন।');
      e.target.value = '';
      return;
    }
    try {
      const dataUrl = await compressImageToDataUrl(file);
      if (dataUrl.length > 700000) {
        setPhotoError(
          `ছবিটি কম্প্রেস করার পরও অনেক বড় (${toBanglaDigits(Math.ceil(MAX_PHOTO_BYTES / 1024))} কেবির কম ছবি দিন)।`
        );
        e.target.value = '';
        return;
      }
      const approxKb = Math.ceil((dataUrl.length * 3) / 4 / 1024);
      setPhotoDataUrl(dataUrl);
      setPhotoInfo(`${file.name} (${toBanglaDigits(approxKb)} কেবি)`);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'ছবি আপলোড করা যায়নি।');
    }
  };

  const cleanNonEmpty = <T extends object>(rows: T[]): T[] =>
    rows.filter((r) =>
      Object.values(r).some((v) => {
        const s = String(v ?? '').trim();
        return s !== '' && s !== 'বাংলাদেশ';
      })
    );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!bpCheck.valid) {
      setTab(0);
      setFormError(bpCheck.error);
      return;
    }
    if (!isEdit && existingBpNumbers.includes(bpCheck.sanitized)) {
      setTab(0);
      setFormError(`বিপি নং ${bpCheck.sanitized} ইতোমধ্যে ডাটাবেজে বিদ্যমান!`);
      return;
    }
    if (!nameBn.trim()) {
      setTab(0);
      setFormError('বাংলায় পূর্ণ নাম লিখুন।');
      return;
    }
    if (!mobile.trim()) {
      setTab(1);
      setFormError('সচল মোবাইল নম্বর দিন।');
      return;
    }
    if (!permUnion) {
      setTab(1);
      setFormError('স্থায়ী ঠিকানার ইউনিয়ন নির্বাচন করুন।');
      return;
    }

    onSave(
      {
        bpNumber: bpCheck.sanitized,
        brushNo: brushNo.trim() || '-',
        nameBn: nameBn.trim(),
        nameEn: nameEn.trim(),
        rank,
        designation: rank,
        mainUnit,
        unit,
        subUnit: subUnit.trim(),
        mobile: toEnglishDigits(mobile.trim()),
        gender,
        bloodGroup,
        permUnion,
        permThana: 'দুমকি',
        permDistrict: 'পটুয়াখালী',
        permVillage: permVillage.trim(),
        presentDistrict: presentDistrict.trim(),
        presentThana: presentThana.trim(),
        presentUnion: initialMember?.presentUnion || '',
        recruitmentDate,
        unitJoinDate,
        dob,
        nid: nid.trim(),
        fatherName: fatherName.trim(),
        motherName: motherName.trim(),
        accountStatus: initialMember?.accountStatus || 'চাকুরীরত',
        photoDataUrl: photoDataUrl || undefined,
        education: cleanNonEmpty(education),
        family: cleanNonEmpty(family),
        training: cleanNonEmpty(training),
        experience: cleanNonEmpty(experience)
      },
      isEdit
    );
  };

  const unitOptions = UNITS_BY_MAIN_UNIT[mainUnit] || [];

  const tabItems: Array<{ id: ModalTab; label: string }> = [
    { id: 0, label: '১. চাকুরী ও ইউনিট' },
    { id: 1, label: '২. ব্যক্তিগত ও ঠিকানা' },
    { id: 2, label: `৩. শিক্ষা ও পরিবার (${toBanglaDigits(education.length + family.length)})` },
    { id: 3, label: `৪. প্রশিক্ষণ ও অভিজ্ঞতা (${toBanglaDigits(training.length + experience.length)})` }
  ];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden my-auto">
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-50">
              {isEdit ? `সদস্যের তথ্য সম্পাদনা — ${initialMember?.bpNumber}` : 'নতুন পুলিশ সদস্য নিবন্ধন / PIMS এন্ট্রি'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              কঠোর ১০ ডিজিট বিপি ভ্যালিডেশন, দুমকীর ৫টি স্থায়ী ইউনিয়ন এবং শিক্ষা ও পারিবারিক তথ্য সংযোজন
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 dark:text-slate-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4-Tab Bar */}
        <div className="px-6 pt-4 pb-2 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-2 bg-white dark:bg-slate-900">
          {tabItems.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                tab === t.id
                  ? 'bg-blue-900 text-white dark:bg-blue-700'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {tab === 0 && (
            <div className="space-y-4">
              {/* BP Number Strict Validation Box */}
              <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-slate-800/70 border border-blue-200 dark:border-slate-700">
                <label className="block text-xs font-bold text-slate-800 dark:text-slate-200 mb-1.5">
                  বিপি নং (BP ছাড়া শুধুমাত্র ১০ ডিজিটের সংখ্যা) *
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={10}
                    disabled={isEdit}
                    value={bpRaw}
                    onChange={(e) => handleBpChange(e.target.value)}
                    placeholder="যেমন: 0123456789 বা 9012345678 (BP লিখবেন না)"
                    className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50 font-mono text-sm font-bold outline-none focus:border-blue-600 disabled:opacity-70"
                  />
                  <div className="text-xs font-semibold shrink-0 flex items-center gap-1.5">
                    {bpCheck.valid ? (
                      <span className="text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> ১০ ডিজিট সঠিক
                      </span>
                    ) : (
                      <span className="text-amber-700 dark:text-amber-400 inline-flex items-center gap-1">
                        <AlertCircle className="w-4 h-4" /> {bpRaw.length}/10 ডিজিট
                      </span>
                    )}
                  </div>
                </div>
                {(bpWarning || (!bpCheck.valid && bpRaw.length > 0)) && (
                  <p className="mt-1.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
                    {bpWarning || bpCheck.error}
                  </p>
                )}
              </div>

              {/* Photo Upload (Max 500 KB) */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="w-16 h-20 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 flex items-center justify-center overflow-hidden shrink-0">
                  {photoDataUrl ? (
                    <img src={photoDataUrl} alt="Member" className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="w-6 h-6 text-slate-400" />
                  )}
                </div>
                <div className="flex-1 space-y-1.5">
                  <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                    সদস্যের ছবি আপলোড (সর্বোচ্চ ৫০০ কেবি — JPG/PNG)
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="text-xs text-slate-700 dark:text-slate-200 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-blue-900 file:text-white hover:file:bg-blue-800 cursor-pointer"
                    />
                    {photoDataUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setPhotoDataUrl('');
                          setPhotoInfo('');
                        }}
                        className="px-2.5 py-1 rounded-md bg-rose-700 text-white text-[11px] font-semibold cursor-pointer"
                      >
                        ছবি সরান
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                    মোবাইলের বড় ছবিও নির্বাচন করলে অটো কম্প্রেস হয়ে ৫০০ কেবির নিচে সেভ হবে।
                  </p>
                  {photoInfo && (
                    <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      নির্বাচিত: {photoInfo}
                    </p>
                  )}
                  {photoError && (
                    <p className="text-xs font-bold text-rose-700 dark:text-rose-400">{photoError}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">নাম (বাংলায়) *</label>
                  <input
                    type="text"
                    value={nameBn}
                    onChange={(e) => setNameBn(e.target.value)}
                    placeholder="পূর্ণ নাম বাংলায়"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">নাম (ইংরেজি)</label>
                  <input
                    type="text"
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    placeholder="Full Name in English"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">র‌্যাংক / পদবী *</label>
                  <select
                    value={rank}
                    onChange={(e) => setRank(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none focus:border-blue-600"
                  >
                    {POLICE_RANKS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">ব্রাশ নং</label>
                  <input
                    type="text"
                    value={brushNo}
                    onChange={(e) => setBrushNo(e.target.value)}
                    placeholder="যেমন: Si(AB) 12"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Main Unit *</label>
                  <select
                    value={mainUnit}
                    onChange={(e) => handleMainUnitChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none focus:border-blue-600"
                  >
                    {mainUnits.map((mu) => (
                      <option key={mu} value={mu}>
                        {mu}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">বর্তমান কর্মস্থল (Unit) *</label>
                  <select
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none focus:border-blue-600"
                  >
                    {unitOptions.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Sub-Unit / ফাঁড়ি</label>
                  <input
                    type="text"
                    value={subUnit}
                    onChange={(e) => setSubUnit(e.target.value)}
                    placeholder="যেমন: রিজার্ভ অফিস"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">চাকুরীতে যোগদান</label>
                  <input
                    type="date"
                    value={recruitmentDate}
                    onChange={(e) => setRecruitmentDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none"
                  />
                  <div className="text-[11px] text-amber-700 dark:text-amber-400 mt-0.5 font-semibold">
                    চাকুরীর মেয়াদ: {calcDurationText(recruitmentDate)}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">কর্মস্থলে যোগদান</label>
                  <input
                    type="date"
                    value={unitJoinDate}
                    onChange={(e) => setUnitJoinDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none"
                  />
                  <div className="text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5 font-semibold">
                    বর্তমান কর্মকাল: {calcDurationText(unitJoinDate)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">মোবাইল নম্বর *</label>
                <input
                  type="text"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">লিঙ্গ</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as 'পুরুষ' | 'মহিলা')}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none"
                >
                  <option value="পুরুষ">পুরুষ</option>
                  <option value="মহিলা">মহিলা</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">রক্তের গ্রুপ</label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none"
                >
                  {BLOOD_GROUPS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">পিতার নাম</label>
                <input
                  type="text"
                  value={fatherName}
                  onChange={(e) => setFatherName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">মাতার নাম</label>
                <input
                  type="text"
                  value={motherName}
                  onChange={(e) => setMotherName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">জাতীয় পরিচয়পত্র (NID)</label>
                <input
                  type="text"
                  value={nid}
                  onChange={(e) => setNid(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">জন্ম তারিখ (৫৯ বছর অটো অবসর)</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none"
                />
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  স্বাভাবিক অবসর: {calcRetirementDate(dob) || '-'}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">বর্তমান জেলা</label>
                <input
                  type="text"
                  value={presentDistrict}
                  onChange={(e) => setPresentDistrict(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">বর্তমান থানা</label>
                <input
                  type="text"
                  value={presentThana}
                  onChange={(e) => setPresentThana(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none"
                />
              </div>

              {/* Permanent Address (5 Dumki Unions) */}
              <div className="sm:col-span-2 lg:col-span-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div className="text-xs font-bold text-blue-900 dark:text-amber-300 mb-3">
                  স্থায়ী ঠিকানা (ইউনিয়ন ভিত্তিক পরিসংখ্যান এই তথ্য থেকে গণনা হয়)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">স্থায়ী জেলা</label>
                    <input
                      type="text"
                      readOnly
                      value="পটুয়াখালী"
                      className="w-full px-3 py-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">স্থায়ী উপজেলা/থানা</label>
                    <input
                      type="text"
                      readOnly
                      value="দুমকি"
                      className="w-full px-3 py-2 rounded-lg border border-dashed border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">স্থায়ী ইউনিয়ন (দুমকি) *</label>
                    <select
                      value={permUnion}
                      onChange={(e) => setPermUnion(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-blue-400 dark:border-amber-500/60 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm font-semibold outline-none focus:border-blue-600"
                    >
                      {DUMKI_UNIONS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">স্থায়ী গ্রাম/রাস্তা</label>
                    <input
                      type="text"
                      value={permVillage}
                      onChange={(e) => setPermVillage(e.target.value)}
                      placeholder="গ্রামের নাম"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm outline-none focus:border-blue-600"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 2 && (
            <div className="space-y-6">
              {/* Education */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-amber-700 dark:text-amber-400">
                    শিক্ষাগত যোগ্যতা ({toBanglaDigits(education.length)})
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      setEducation((prev) => [
                        ...prev,
                        { degree: '', subject: '', institute: '', board: '', year: '' }
                      ])
                    }
                    className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ নতুন সারি যোগ করুন</span>
                  </button>
                </div>

                {education.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    কোনো সারি যুক্ত নেই। &quot;+ নতুন সারি যোগ করুন&quot; চাপুন।
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {education.map((row, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-1 sm:grid-cols-6 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 items-end"
                      >
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">ডিগ্রী</label>
                          <input
                            type="text"
                            value={row.degree}
                            placeholder="যেমন: এসএসসি"
                            onChange={(e) =>
                              setEducation((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, degree: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">বিষয়/বিভাগ</label>
                          <input
                            type="text"
                            value={row.subject}
                            placeholder="বিজ্ঞান/মানবিক"
                            onChange={(e) =>
                              setEducation((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, subject: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">প্রতিষ্ঠান</label>
                          <input
                            type="text"
                            value={row.institute}
                            placeholder="বিদ্যালয়/কলেজ"
                            onChange={(e) =>
                              setEducation((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, institute: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">বোর্ড/বিশ্ববিদ্যালয়</label>
                          <input
                            type="text"
                            value={row.board}
                            placeholder="বরিশাল বোর্ড"
                            onChange={(e) =>
                              setEducation((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, board: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">পাশের সন</label>
                          <input
                            type="text"
                            value={row.year}
                            placeholder="২০১৫"
                            onChange={(e) =>
                              setEducation((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, year: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setEducation((prev) => prev.filter((_, i) => i !== idx))}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>মুছুন</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Family */}
              <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-amber-700 dark:text-amber-400">
                    পারিবারিক তথ্য ({toBanglaDigits(family.length)})
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      setFamily((prev) => [
                        ...prev,
                        { relation: '', name: '', nid: '', occupation: '', blood: '', mobile: '' }
                      ])
                    }
                    className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ নতুন সারি যোগ করুন</span>
                  </button>
                </div>

                {family.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    কোনো সারি যুক্ত নেই। &quot;+ নতুন সারি যোগ করুন&quot; চাপুন।
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {family.map((row, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-1 sm:grid-cols-7 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 items-end"
                      >
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">সম্পর্ক</label>
                          <input
                            type="text"
                            value={row.relation}
                            placeholder="পিতা/মাতা/স্ত্রী"
                            onChange={(e) =>
                              setFamily((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, relation: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">নাম</label>
                          <input
                            type="text"
                            value={row.name}
                            placeholder="পূর্ণ নাম"
                            onChange={(e) =>
                              setFamily((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, name: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">NID নং</label>
                          <input
                            type="text"
                            value={row.nid}
                            onChange={(e) =>
                              setFamily((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, nid: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">পেশা</label>
                          <input
                            type="text"
                            value={row.occupation}
                            onChange={(e) =>
                              setFamily((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, occupation: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">রক্ত</label>
                          <input
                            type="text"
                            value={row.blood}
                            placeholder="O+"
                            onChange={(e) =>
                              setFamily((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, blood: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">মোবাইল</label>
                          <input
                            type="text"
                            value={row.mobile}
                            onChange={(e) =>
                              setFamily((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, mobile: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setFamily((prev) => prev.filter((_, i) => i !== idx))}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>মুছুন</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 3 && (
            <div className="space-y-6">
              {/* Training */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-amber-700 dark:text-amber-400">
                    অভ্যন্তরীণ/বৈদেশিক প্রশিক্ষণ ({toBanglaDigits(training.length)})
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      setTraining((prev) => [
                        ...prev,
                        { type: 'মৌলিক', name: '', institute: '', start: '', end: '' }
                      ])
                    }
                    className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ প্রশিক্ষণ যোগ করুন</span>
                  </button>
                </div>

                {training.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    কোনো প্রশিক্ষণ যুক্ত নেই। &quot;+ প্রশিক্ষণ যোগ করুন&quot; চাপুন।
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {training.map((row, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-1 sm:grid-cols-6 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 items-end"
                      >
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">ধরন</label>
                          <input
                            type="text"
                            value={row.type}
                            onChange={(e) =>
                              setTraining((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, type: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">প্রশিক্ষণের নাম</label>
                          <input
                            type="text"
                            value={row.name}
                            onChange={(e) =>
                              setTraining((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, name: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">প্রতিষ্ঠান</label>
                          <input
                            type="text"
                            value={row.institute}
                            onChange={(e) =>
                              setTraining((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, institute: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">শুরুর তারিখ</label>
                          <input
                            type="date"
                            value={row.start}
                            onChange={(e) =>
                              setTraining((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, start: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">শেষের তারিখ</label>
                          <input
                            type="date"
                            value={row.end}
                            onChange={(e) =>
                              setTraining((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, end: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setTraining((prev) => prev.filter((_, i) => i !== idx))}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>মুছুন</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Experience */}
              <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-amber-700 dark:text-amber-400">
                    পূর্ব অভিজ্ঞতা ({toBanglaDigits(experience.length)})
                  </h4>
                  <button
                    type="button"
                    onClick={() =>
                      setExperience((prev) => [
                        ...prev,
                        { subject: '', institute: '', start: '', end: '', country: 'বাংলাদেশ' }
                      ])
                    }
                    className="px-3 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ অভিজ্ঞতা যোগ করুন</span>
                  </button>
                </div>

                {experience.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    কোনো অভিজ্ঞতা যুক্ত নেই। &quot;+ অভিজ্ঞতা যোগ করুন&quot; চাপুন।
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {experience.map((row, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-1 sm:grid-cols-6 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 items-end"
                      >
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">বিষয়</label>
                          <input
                            type="text"
                            value={row.subject}
                            onChange={(e) =>
                              setExperience((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, subject: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">প্রতিষ্ঠান</label>
                          <input
                            type="text"
                            value={row.institute}
                            onChange={(e) =>
                              setExperience((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, institute: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">যোগদান</label>
                          <input
                            type="date"
                            value={row.start}
                            onChange={(e) =>
                              setExperience((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, start: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">প্রস্থান</label>
                          <input
                            type="date"
                            value={row.end}
                            onChange={(e) =>
                              setExperience((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, end: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">দেশ</label>
                          <input
                            type="text"
                            value={row.country}
                            onChange={(e) =>
                              setExperience((prev) =>
                                prev.map((it, i) => (i === idx ? { ...it, country: e.target.value } : it))
                              )
                            }
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => setExperience((prev) => prev.filter((_, i) => i !== idx))}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>মুছুন</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {formError && (
            <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 text-xs font-semibold text-rose-800 dark:text-rose-200">
              {formError}
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              বাতিল
            </button>

            <div className="flex items-center gap-2">
              {tab > 0 && (
                <button
                  type="button"
                  onClick={() => setTab((prev) => (prev - 1) as ModalTab)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  ← পূর্ববর্তী
                </button>
              )}
              {tab < 3 && (
                <button
                  type="button"
                  onClick={() => setTab((prev) => (prev + 1) as ModalTab)}
                  className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-900 dark:text-slate-100 text-sm font-semibold cursor-pointer"
                >
                  পরবর্তী →
                </button>
              )}
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-blue-900 hover:bg-blue-800 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-slate-950 text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{isEdit ? 'তথ্য সংরক্ষণ করুন' : 'ডাটাবেজে যোগ করুন'}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
