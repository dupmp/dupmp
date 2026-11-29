import { useState } from 'react';
import { CheckCircle2, Cloud, Code2, Database, FileSpreadsheet, Globe, ShieldCheck, Upload } from 'lucide-react';
import { FIREBASE_CONFIG_META, SUPER_ADMIN_EMAIL } from '../firebase';
import { GasFilesExporter } from './GasFilesExporter';
import { toBanglaDigits } from '../utils/policeFormatters';

interface CloudflareGuidePanelProps {
  isAdmin: boolean;
  isFirebaseLive: boolean;
  memberCount: number;
  onOpenCsvImporter: () => void;
  onSeedInitialData: () => Promise<void>;
}

export function CloudflareGuidePanel({
  isAdmin,
  isFirebaseLive,
  memberCount,
  onOpenCsvImporter,
  onSeedInitialData
}: CloudflareGuidePanelProps) {
  const [showLegacyGas, setShowLegacyGas] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const handleSeed = async () => {
    if (seeding) return;
    setSeeding(true);
    try {
      await onSeedInitialData();
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Firebase + Cloudflare Pages Overview */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <Cloud className="w-5 h-5 text-blue-800 dark:text-amber-400" />
              <span>Cloudflare Pages + Firebase ডাটাবেজ ও শিট মাইগ্রেশন</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              এখন আর Google Apps Script-এর &quot;Google Apps লিপি দ্বারা তৈরি&quot; সতর্কবার্তা আসবে না — সম্পূর্ণ পোর্টাল সরাসরি Firebase ও Cloudflare Pages-এ চলবে।
            </p>
          </div>

          {isAdmin && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onOpenCsvImporter}
                className="px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Google Sheet (.csv) ইমপোর্ট করুন</span>
              </button>
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeed}
                className="px-3.5 py-2.5 rounded-lg bg-blue-900 hover:bg-blue-800 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>{seeding ? 'আপলোড হচ্ছে...' : 'নমুনা সদস্য Firebase-এ তুলুন'}</span>
              </button>
            </div>
          )}
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
            <div className="font-bold text-blue-900 dark:text-amber-300 flex items-center gap-1.5">
              <Database className="w-4 h-4" />
              <span>Firebase Firestore সংযোগ</span>
            </div>
            <div className="text-slate-700 dark:text-slate-200 font-semibold">
              {isFirebaseLive ? 'সক্রিয় (লাইভ ডাটাবেজ যুক্ত)' : 'প্রিভিউ মোড (সাইন-ইন করুন)'}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono truncate">
              Project: {FIREBASE_CONFIG_META.projectId}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
            <div className="font-bold text-blue-900 dark:text-amber-300 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>সুপার এডমিন ইমেইল</span>
            </div>
            <div className="font-mono font-bold text-slate-900 dark:text-slate-100">
              {SUPER_ADMIN_EMAIL}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              বর্তমান মোট রেকর্ড: {toBanglaDigits(memberCount)} জন সদস্য
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1">
            <div className="font-bold text-blue-900 dark:text-amber-300 flex items-center gap-1.5">
              <Globe className="w-4 h-4" />
              <span>Cloudflare Pages খরচ</span>
            </div>
            <div className="text-emerald-700 dark:text-emerald-400 font-bold">
              সম্পূর্ণ ফ্রি (কোনো কার্ড লাগে না)
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              আনলিমিটেড ব্যান্ডউইথ + ফ্রি SSL + SPA রাউটিং প্রস্তুত (<code className="font-mono">_redirects</code>)
            </div>
          </div>
        </div>

        {/* 3-Step Cloudflare Pages Guide */}
        <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/50 dark:bg-slate-800/40 p-5 space-y-3">
          <h3 className="text-sm sm:text-base font-bold text-blue-950 dark:text-amber-300">
            Cloudflare Pages-এ লাইভ করার ৩টি সহজ ধাপ (ফ্রি প্ল্যান · কার্ড ছাড়াই)
          </h3>
          <ol className="space-y-2 text-xs sm:text-sm text-slate-800 dark:text-slate-200 list-decimal pl-5">
            <li>
              <strong>কোড বিল্ড / GitHub Push:</strong> প্রজেক্টে <code className="font-mono bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">npm run build</code> চালালে <code className="font-mono font-bold">dist</code> ফোল্ডার তৈরি হবে (অথবা আপনার GitHub রিপোজিটরিতে Push করুন)।
            </li>
            <li>
              <strong>Cloudflare Pages-এ আপলোড:</strong> Cloudflare ড্যাশবোর্ডে (<em>Workers &amp; Pages → Create → Pages</em>) গিয়ে <strong>Connect to Git</strong> অথবা <strong>Direct Upload</strong> বেছে <code className="font-mono font-bold">dist</code> ফোল্ডার আপলোড করুন। Build Command দিন <code className="font-mono bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded">npm run build</code> এবং Output Directory দিন <code className="font-mono bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded">dist</code>।
            </li>
            <li>
              <strong>Firebase Authorized Domain যোগ:</strong> লাইভ লিংক (যেমন <code className="font-mono font-bold">dupmp.pages.dev</code>) পাওয়ার পর Firebase Console → <em>Authentication → Settings → Authorized domains</em>-এ আপনার <code className="font-mono">.pages.dev</code> ডোমেইনটি Add করুন, যেন Google সাইন-ইন নির্বিঘ্নে কাজ করে।
            </li>
          </ol>
          <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 pt-1">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>আগের Google Sheet-এর ১৫ জন সদস্যের তথ্য নষ্ট হবে না — শিট থেকে CSV ডাউনলোড করে উপরের সবুজ বাটনে চাপলেই Firebase-এ যুক্ত হবে।</span>
          </div>
        </div>
      </div>

      {/* Collapsible Legacy GAS Code Exporter */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-slate-200">
            <Code2 className="w-4 h-4 text-slate-500" />
            <span>পুরনো Google Apps Script ব্যাকআপ কোড (ঐচ্ছিক)</span>
          </div>
          <button
            type="button"
            onClick={() => setShowLegacyGas((prev) => !prev)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {showLegacyGas ? 'লুকান' : '২১টি GAS ফাইল দেখুন'}
          </button>
        </div>

        {showLegacyGas && (
          <div className="mt-5 pt-5 border-t border-slate-200 dark:border-slate-800">
            <GasFilesExporter />
          </div>
        )}
      </div>
    </div>
  );
}
