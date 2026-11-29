import { useState } from 'react';
import { Eye, EyeOff, KeyRound, Loader2, LogIn, ShieldCheck, UserPlus, X } from 'lucide-react';
import {
  registerWithBpPassword,
  signInWithBpPassword,
  signInWithGooglePopup,
  SUPER_ADMIN_EMAIL
} from '../firebase';
import { toEnglishDigits, validateTenDigitBp } from '../utils/policeFormatters';

interface LoginModalProps {
  onClose: () => void;
  onSuccessToast: (message: string) => void;
}

function mapFirebaseAuthError(err: unknown): { message: string; needsEmailProvider?: boolean } {
  const code = typeof err === 'object' && err !== null && 'code' in err ? String((err as { code?: unknown }).code) : '';
  const rawMessage = err instanceof Error ? err.message : String(err || '');

  if (code === 'auth/operation-not-allowed' || rawMessage.includes('operation-not-allowed')) {
    return {
      needsEmailProvider: true,
      message:
        'Firebase Console-এ Email/Password লগইন পদ্ধতি এখনো চালু (Enable) করা হয়নি। Authentication → Sign-in method থেকে Email/Password চালু করুন, অথবা নিচের Google লগইন ব্যবহার করুন।'
    };
  }
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found'
  ) {
    return {
      message: 'বিপি নম্বর বা পাসওয়ার্ড সঠিক নয়। প্রথমবার হলে উপরের "নতুন BP অ্যাকাউন্ট" ট্যাব থেকে পাসওয়ার্ড তৈরি করুন।'
    };
  }
  if (code === 'auth/email-already-in-use') {
    return {
      message: 'এই বিপি নম্বরে আগে থেকেই অ্যাকাউন্ট তৈরি আছে। "বিপি লগইন" ট্যাব থেকে প্রবেশ করুন।'
    };
  }
  if (code === 'auth/weak-password') {
    return {
      message: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।'
    };
  }
  if (code === 'auth/popup-closed-by-user') {
    return {
      message: 'Google লগইন পপআপ বন্ধ করা হয়েছে।'
    };
  }
  if (code === 'auth/unauthorized-domain') {
    return {
      message: 'এই ডোমেইনটি Firebase Console → Authentication → Settings → Authorized domains-এ যুক্ত করুন।'
    };
  }
  return { message: rawMessage || 'লগইন সম্পন্ন হয়নি। আবার চেষ্টা করুন।' };
}

export function LoginModal({ onClose, onSuccessToast }: LoginModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [bpNumber, setBpNumber] = useState('');
  const [nameBn, setNameBn] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [needsEmailProvider, setNeedsEmailProvider] = useState(false);

  const handleBpChange = (val: string) => {
    const cleaned = toEnglishDigits(val).replace(/^bp/i, '').replace(/\D/g, '').slice(0, 10);
    setBpNumber(cleaned);
  };

  const handleBpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setNeedsEmailProvider(false);

    const bpCheck = validateTenDigitBp(bpNumber);
    if (!bpCheck.valid) {
      setErrorMsg(bpCheck.error || 'সঠিক ১০ ডিজিটের বিপি নম্বর লিখুন।');
      return;
    }

    if (mode === 'register') {
      if (!nameBn.trim()) {
        setErrorMsg('আপনার বাংলা নাম লিখুন।');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('পাসওয়ার্ড এবং নিশ্চিত পাসওয়ার্ড মিলছে না।');
        return;
      }
    } else if (!password) {
      setErrorMsg('পাসওয়ার্ড লিখুন।');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'register') {
        await registerWithBpPassword(bpCheck.sanitized, nameBn, password);
        onSuccessToast(`বিপি ${bpCheck.sanitized} (${nameBn.trim()}) সফলভাবে নিবন্ধিত ও লগইন হয়েছে।`);
      } else {
        await signInWithBpPassword(bpCheck.sanitized, password);
        onSuccessToast(`স্বাগতম, বিপি ${bpCheck.sanitized} — লাইভ ডাটাবেজ সংযুক্ত হয়েছে।`);
      }
      onClose();
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      setErrorMsg(mapped.message);
      setNeedsEmailProvider(Boolean(mapped.needsEmailProvider));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAdminLogin = async () => {
    setErrorMsg('');
    setGoogleLoading(true);
    try {
      const user = await signInWithGooglePopup();
      onSuccessToast(`স্বাগতম, ${user.displayName || user.email} — Firebase ডাটাবেজ সংযুক্ত হয়েছে।`);
      onClose();
    } catch (err) {
      const mapped = mapFirebaseAuthError(err);
      setErrorMsg(mapped.message);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-950 to-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <h2 className="text-sm sm:text-base font-bold leading-tight">
                DUPMP পোর্টাল লগইন
              </h2>
              <p className="text-[11px] text-slate-300">
                ১০-ডিজিট বিপি নম্বর ও পাসওয়ার্ড দিয়ে প্রবেশ করুন
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Tabs: BP Login / Register BP */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className={`py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                mode === 'login'
                  ? 'bg-blue-900 text-white shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-700'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>বিপি নং লগইন</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
              }}
              className={`py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                mode === 'register'
                  ? 'bg-blue-900 text-white shadow-sm'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-700'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>নতুন BP অ্যাকাউন্ট</span>
            </button>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs text-rose-900 dark:text-rose-200 space-y-1.5">
              <div className="font-semibold">{errorMsg}</div>
              {needsEmailProvider && (
                <div className="text-[11px] text-rose-800 dark:text-rose-300 leading-relaxed">
                  <strong>চালু করার ধাপ:</strong> Firebase Console → Authentication → Sign-in method → Add new provider → <strong>Email/Password</strong> → Enable → Save।
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleBpSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                বিপি নম্বর (১০ ডিজিট)
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={bpNumber}
                onChange={(e) => handleBpChange(e.target.value)}
                placeholder="যেমন: 0223244906"
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  পূর্ণ নাম (বাংলা)
                </label>
                <input
                  type="text"
                  value={nameBn}
                  onChange={(e) => setNameBn(e.target.value)}
                  placeholder="যেমন: মোঃ মাসুদ রানা"
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                পাসওয়ার্ড
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'register' ? 'কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড' : 'আপনার পাসওয়ার্ড দিন'}
                  className="w-full px-3 py-2.5 pr-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  পাসওয়ার্ড নিশ্চিত করুন
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="আবার পাসওয়ার্ড লিখুন"
                  className="w-full px-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-blue-900 hover:bg-blue-800 disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>অপেক্ষা করুন...</span>
                </>
              ) : mode === 'login' ? (
                <>
                  <LogIn className="w-4 h-4" />
                  <span>বিপি নং দিয়ে লগইন করুন</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>অ্যাকাউন্ট তৈরি ও লগইন করুন</span>
                </>
              )}
            </button>
          </form>

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-700" />
            </div>
            <div className="relative flex justify-center text-[11px]">
              <span className="bg-white dark:bg-slate-900 px-2.5 text-slate-500 dark:text-slate-400 font-semibold">
                অথবা সুপার এডমিন প্রবেশ
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={googleLoading}
            onClick={handleGoogleAdminLogin}
            className="w-full py-2.5 px-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {googleLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-blue-700 dark:text-amber-400" />
            )}
            <span>Google দিয়ে এডমিন লগইন ({SUPER_ADMIN_EMAIL})</span>
          </button>
        </div>
      </div>
    </div>
  );
}
