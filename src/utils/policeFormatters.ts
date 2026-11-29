import { DUMKI_UNIONS } from '../data/dupmpSeedData';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBanglaDigits(value: string | number): string {
  return String(value ?? '').replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function toEnglishDigits(value: string): string {
  return String(value ?? '').replace(/[০-৯]/g, (d) => {
    const idx = BN_DIGITS.indexOf(d);
    return idx >= 0 ? String(idx) : d;
  });
}

export interface BpValidationResult {
  valid: boolean;
  sanitized: string;
  hadPrefix: boolean;
  error: string;
}

export function validateTenDigitBp(raw: string): BpValidationResult {
  const converted = toEnglishDigits(raw).trim();
  const hadPrefix = /bp/i.test(converted);
  const digitsOnly = converted.replace(/\D/g, '').slice(0, 10);

  if (!converted) {
    return {
      valid: false,
      sanitized: '',
      hadPrefix: false,
      error: '১০ ডিজিটের বিপি নম্বর লিখুন।'
    };
  }
  if (hadPrefix) {
    return {
      valid: false,
      sanitized: digitsOnly,
      hadPrefix: true,
      error: 'বিপি নম্বরের শুরুতে "BP" লেখা যাবে না — শুধু ১০ ডিজিটের সংখ্যা দিন।'
    };
  }
  if (/\D/.test(converted)) {
    return {
      valid: false,
      sanitized: digitsOnly,
      hadPrefix: false,
      error: 'শুধুমাত্র ইংরেজি সংখ্যা (0-9) ব্যবহার করুন।'
    };
  }
  if (!/^\d{10}$/.test(digitsOnly)) {
    return {
      valid: false,
      sanitized: digitsOnly,
      hadPrefix: false,
      error: `বিপি নম্বর অবশ্যই ঠিক ১০ ডিজিটের হতে হবে (বর্তমান: ${toBanglaDigits(digitsOnly.length)} ডিজিট)।`
    };
  }
  return {
    valid: true,
    sanitized: digitsOnly,
    hadPrefix: false,
    error: ''
  };
}

export function normalizeDumkiUnion(raw: string): string {
  const s = String(raw || '').trim().replace(/\s+/g, ' ');
  if (!s) return '';
  if (s.includes('পাংগা') || s.includes('পাঙ্গা')) return DUMKI_UNIONS[0];
  if (s.includes('লেবু')) return DUMKI_UNIONS[1];
  if (s.includes('মুরাদ')) return DUMKI_UNIONS[2];
  if (s.includes('আংগা') || s.includes('আঙ্গ্রা') || s.includes('আংগরা')) return DUMKI_UNIONS[3];
  if (s.includes('শ্রীরাম')) return DUMKI_UNIONS[4];
  return s;
}

export function calcDurationText(startIso: string): string {
  if (!startIso) return '-';
  const d1 = new Date(startIso);
  if (Number.isNaN(d1.getTime())) return '-';
  const d2 = new Date();
  if (d2 < d1) return '০ দিন';
  let y = d2.getFullYear() - d1.getFullYear();
  let m = d2.getMonth() - d1.getMonth();
  let d = d2.getDate() - d1.getDate();
  if (d < 0) {
    m -= 1;
    d += new Date(d2.getFullYear(), d2.getMonth(), 0).getDate();
  }
  if (m < 0) {
    y -= 1;
    m += 12;
  }
  const parts: string[] = [];
  if (y > 0) parts.push(`${toBanglaDigits(y)} বছর`);
  if (m > 0) parts.push(`${toBanglaDigits(m)} মাস`);
  parts.push(`${toBanglaDigits(d)} দিন`);
  return parts.join(' ');
}

export function calcRetirementDate(dobIso: string): string {
  if (!dobIso) return '';
  const m = dobIso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return '';
  const year = Number(m[1]) + 59;
  const month = Number(m[2]);
  let day = Number(m[3]);
  if (month === 2 && day === 29) {
    const isLeap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    if (!isLeap) day = 28;
  }
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}
