import { useRef, useState } from 'react';
import { Check, Code2, Copy, Download, FileArchive, FileCode, FileText, Zap } from 'lucide-react';
import { ALL_GAS_FILES, type GasFileEntry } from '../gas';
import { createZipBlob } from '../utils/zipBuilder';

type FileFilter = 'ALL' | 'Script' | 'HTML';

export function GasFilesExporter() {
  const [filter, setFilter] = useState<FileFilter>('ALL');
  const [selectedFile, setSelectedFile] = useState<GasFileEntry>(ALL_GAS_FILES[0]);
  const [copiedFilename, setCopiedFilename] = useState<string>('');
  const [downloadHint, setDownloadHint] = useState<string>('');
  const codeBoxRef = useRef<HTMLPreElement | null>(null);

  const visibleFiles = ALL_GAS_FILES.filter((f) => {
    if (filter === 'ALL') return true;
    return f.gasType === filter;
  });

  const scriptCount = ALL_GAS_FILES.filter((f) => f.gasType === 'Script').length;
  const htmlCount = ALL_GAS_FILES.filter((f) => f.gasType === 'HTML').length;

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 300);
  };

  const handleCopy = async (file: GasFileEntry) => {
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(file.content);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        const ta = document.createElement('textarea');
        ta.value = file.content;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        copied = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        copied = false;
      }
    }

    if (copied) {
      setCopiedFilename(file.filename);
      setTimeout(() => setCopiedFilename(''), 2200);
    } else if (codeBoxRef.current) {
      const range = document.createRange();
      range.selectNodeContents(codeBoxRef.current);
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
      }
      setDownloadHint('সম্পূর্ণ কোড সিলেক্ট করা হয়েছে — Ctrl+C চাপুন।');
      setTimeout(() => setDownloadHint(''), 3500);
    }
  };

  const handleDownloadSingle = (file: GasFileEntry) => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    triggerDownload(blob, file.filename);
    setDownloadHint(`${file.filename} ডাউনলোড শুরু হয়েছে।`);
    setTimeout(() => setDownloadHint(''), 3000);
  };

  const handleDownloadZip = () => {
    const zipBlob = createZipBlob(
      ALL_GAS_FILES.map((f) => ({
        name: `DUPMP_Apps_Script/${f.filename}`,
        content: f.content
      }))
    );
    triggerDownload(zipBlob, 'DUPMP_Updated_21_Files.zip');
    setDownloadHint('সব ২১টি ফাইলসহ DUPMP_Updated_21_Files.zip ডাউনলোড হয়েছে — Extract করলেই আলাদা .gs ও .html ফাইল পাবেন।');
    setTimeout(() => setDownloadHint(''), 5000);
  };

  const handleDownloadBundle = () => {
    const bundleText = ALL_GAS_FILES.map(
      (f) => `==================== FILE: ${f.filename} (${f.gasType}) ====================\n${f.content}\n\n`
    ).join('');
    const blob = new Blob([bundleText], { type: 'text/plain;charset=utf-8' });
    triggerDownload(blob, 'DUPMP_Updated_AppsScript_Bundle.txt');
    setDownloadHint('DUPMP_Updated_AppsScript_Bundle.txt ডাউনলোড হয়েছে।');
    setTimeout(() => setDownloadHint(''), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
              <Code2 className="w-5 h-5 text-blue-800 dark:text-amber-400" />
              <span>Google Apps Script (লাইভ সার্ভার) — সব {ALL_GAS_FILES.length}টি আপডেটেড ফাইল</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              এখানে শুধু <code className="font-mono font-bold">Code.gs</code> নয় — মোট <strong>{scriptCount}টি .gs</strong> ও <strong>{htmlCount}টি .html</strong> ফাইল রয়েছে। একসাথে সবগুলো আলাদা ফাইল পেতে <strong>.zip</strong> ডাউনলোড করুন অথবা বাম তালিকা থেকে প্রতিটি ফাইল ক্লিক করুন।
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadZip}
              className="px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <FileArchive className="w-4 h-4" />
              <span>সব {ALL_GAS_FILES.length}টি ফাইল একসাথে (.zip)</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadBundle}
              className="px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>সব কোড (.txt)</span>
            </button>
          </div>
        </div>

        {downloadHint && (
          <div className="mt-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 text-xs sm:text-sm font-semibold text-emerald-900 dark:text-emerald-200">
            {downloadHint}
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <strong className="text-blue-900 dark:text-amber-300 block mb-0.5">১. Noto Sans Bengali ও অক্ষত লোগো</strong>
            <span className="text-slate-600 dark:text-slate-300">ওয়েবসাইট, রিপোর্ট ও সকল PDF-এ স্পষ্ট Noto Sans Bengali ফন্ট এবং লাইট/ডার্ক থিম।</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <strong className="text-blue-900 dark:text-amber-300 block mb-0.5">২. ০-সহ ১০-ডিজিট BP ও ৫০০ কেবি ছবি</strong>
            <span className="text-slate-600 dark:text-slate-300">শুরুতে <code className="font-mono font-bold">0</code> থাকলেও ১০-ডিজিট বিপি অক্ষত থাকবে, ৫ ইউনিয়ন ও ছবি সর্বোচ্চ ৫০০ কেবি সীমা।</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <strong className="text-blue-900 dark:text-amber-300 flex items-center gap-1 mb-0.5">
              <Zap className="w-3.5 h-3.5 text-amber-500" /> ৩. সার্ভার PDF ও JSON-মুক্ত অনুমোদন
            </strong>
            <span className="text-slate-600 dark:text-slate-300">সদস্য মার্ক করে সার্ভার PDF ডাউনলোড, বাল্ক অনুমোদন ও পরিবর্তন আবেদনে সহজ বাংলা প্রদর্শনী।</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* File List */}
        <div className="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm flex flex-col gap-3">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setFilter('ALL')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                filter === 'ALL'
                  ? 'bg-blue-900 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              সব ({ALL_GAS_FILES.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('Script')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                filter === 'Script'
                  ? 'bg-blue-900 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              Backend .gs ({scriptCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('HTML')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                filter === 'HTML'
                  ? 'bg-blue-900 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              Frontend .html ({htmlCount})
            </button>
          </div>

          <div className="max-h-[590px] overflow-y-auto space-y-1.5 pr-1">
            {visibleFiles.map((file) => {
              const active = selectedFile.filename === file.filename;
              return (
                <button
                  key={file.filename}
                  type="button"
                  onClick={() => setSelectedFile(file)}
                  className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-900 text-white border-blue-800 dark:bg-blue-800'
                      : 'bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-blue-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs sm:text-sm font-bold flex items-center gap-2">
                      {file.gasType === 'Script' ? (
                        <FileCode className="w-4 h-4 shrink-0" />
                      ) : (
                        <FileText className="w-4 h-4 shrink-0" />
                      )}
                      {file.filename}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        active
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {file.gasType}
                    </span>
                  </div>
                  <p className={`text-[11px] mt-1 line-clamp-2 ${active ? 'text-blue-100' : 'text-slate-600 dark:text-slate-400'}`}>
                    {file.summary}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Code Viewer */}
        <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
          <div className="px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-mono font-bold text-sm text-slate-900 dark:text-slate-50">
                {selectedFile.filename}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-400">{selectedFile.summary}</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy(selectedFile)}
                className="px-3 py-1.5 rounded-lg bg-blue-900 hover:bg-blue-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedFilename === selectedFile.filename ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                    <span>কপি হয়েছে</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>কোড কপি করুন</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleDownloadSingle(selectedFile)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>ডাউনলোড</span>
              </button>
            </div>
          </div>

          <pre
            ref={codeBoxRef}
            className="p-4 text-xs font-mono leading-relaxed text-slate-800 dark:text-slate-200 bg-slate-50/50 dark:bg-slate-950 overflow-auto max-h-[560px]"
          >
            <code>{selectedFile.content}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
