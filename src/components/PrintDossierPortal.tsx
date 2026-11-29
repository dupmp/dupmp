import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { Download, FileText, Loader2, Printer, X } from 'lucide-react';
import { BRAND_LOGO_DATA_URL, type PoliceMember } from '../data/dupmpSeedData';
import { calcDurationText, calcRetirementDate, normalizeDumkiUnion, toBanglaDigits } from '../utils/policeFormatters';

export interface PrintJob {
  members: PoliceMember[];
  mode: 'pims' | 'roster';
}

interface PrintDossierPortalProps {
  printJob: PrintJob | null;
  onClose: () => void;
}

function MemberPhotoBox({ photoDataUrl, nameBn }: { photoDataUrl?: string; nameBn: string }) {
  const [failed, setFailed] = useState(false);

  if (!photoDataUrl || failed) {
    return (
      <div className="w-16 h-20 border border-slate-400 rounded flex items-center justify-center text-[10px] text-slate-500 text-center bg-slate-50 shrink-0 p-1">
        সদস্যের ছবি
      </div>
    );
  }

  return (
    <div className="w-16 h-20 border border-slate-400 rounded flex items-center justify-center overflow-hidden bg-slate-50 shrink-0">
      <img
        src={photoDataUrl}
        alt={nameBn}
        crossOrigin={photoDataUrl.startsWith('http') ? 'anonymous' : undefined}
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
}

export function PrintDossierPortal({ printJob, onClose }: PrintDossierPortalProps) {
  const pagesContainerRef = useRef<HTMLDivElement | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [pdfError, setPdfError] = useState('');

  if (!printJob || printJob.members.length === 0 || typeof document === 'undefined') {
    return null;
  }

  const todayText = new Date().toLocaleDateString('bn-BD', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const handleDownloadPdfFile = async () => {
    if (!pagesContainerRef.current || downloading) return;
    setDownloading(true);
    setPdfError('');

    try {
      const pageNodes = Array.from(
        pagesContainerRef.current.querySelectorAll<HTMLElement>('.print-pims-page')
      );
      if (pageNodes.length === 0) {
        throw new Error('কোনো PDF পৃষ্ঠা পাওয়া যায়নি।');
      }

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 6;
      const printableWidth = pageWidth - margin * 2;
      const printableHeight = pageHeight - margin * 2;

      let firstPdfPage = true;

      for (const node of pageNodes) {
        const prevWidth = node.style.width;
        const prevMaxWidth = node.style.maxWidth;
        const prevMargin = node.style.margin;

        node.style.width = '794px';
        node.style.maxWidth = '794px';
        node.style.margin = '0';

        // Wait a frame so browser computes exact 794px A4 height before capture
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

        const captureWidth = node.offsetWidth || 794;
        const captureHeight = node.offsetHeight;

        let dataUrl: string;
        try {
          try {
            dataUrl = await toPng(node, {
              backgroundColor: '#ffffff',
              pixelRatio: 2,
              cacheBust: false,
              width: captureWidth,
              height: captureHeight,
              style: {
                margin: '0',
                transform: 'none',
                boxShadow: 'none',
                borderRadius: '0'
              }
            });
          } catch {
            // Retry skipping external non-data images if CORS blocks canvas export
            dataUrl = await toPng(node, {
              backgroundColor: '#ffffff',
              pixelRatio: 2,
              cacheBust: false,
              width: captureWidth,
              height: captureHeight,
              style: {
                margin: '0',
                transform: 'none',
                boxShadow: 'none',
                borderRadius: '0'
              },
              filter: (el) => !(el instanceof HTMLImageElement && el.src.startsWith('http'))
            });
          }
        } finally {
          node.style.width = prevWidth;
          node.style.maxWidth = prevMaxWidth;
          node.style.margin = prevMargin;
        }

        const imgProps = pdf.getImageProperties(dataUrl);
        const renderHeight = (imgProps.height * printableWidth) / imgProps.width;

        if (renderHeight <= printableHeight) {
          if (!firstPdfPage) pdf.addPage();
          pdf.addImage(dataUrl, 'PNG', margin, margin, printableWidth, renderHeight, undefined, 'FAST');
          firstPdfPage = false;
        } else {
          // Slice tall tables across multiple A4 pages cleanly
          let remainingHeight = renderHeight;
          let yOffset = 0;
          while (remainingHeight > 0) {
            if (!firstPdfPage) pdf.addPage();
            pdf.addImage(
              dataUrl,
              'PNG',
              margin,
              margin - yOffset,
              printableWidth,
              renderHeight,
              undefined,
              'FAST'
            );
            firstPdfPage = false;
            remainingHeight -= printableHeight;
            yOffset += printableHeight;
          }
        }
      }

      const fileName =
        printJob.mode === 'pims' && printJob.members.length === 1
          ? `DUPMP_PIMS_${printJob.members[0].bpNumber}.pdf`
          : `DUPMP_${printJob.mode === 'roster' ? 'Roster' : 'PIMS'}_${new Date().toISOString().slice(0, 10)}.pdf`;

      pdf.save(fileName);
    } catch (err) {
      setPdfError(
        err instanceof Error
          ? `PDF ডাউনলোড ত্রুটি: ${err.message} (পাশের 'প্রিন্ট / Save PDF' বাটন ব্যবহার করে দেখতে পারেন)`
          : 'PDF তৈরি করতে সমস্যা হয়েছে।'
      );
    } finally {
      setDownloading(false);
    }
  };

  return createPortal(
    <div
      id="dupmpPrintRoot"
      className="fixed inset-0 z-[60] bg-slate-950/85 backdrop-blur-sm flex flex-col"
    >
      {/* Top Action Toolbar (Hidden during print) */}
      <div className="no-print bg-slate-900 text-white border-b border-slate-700 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0 shadow-lg">
        <div className="flex items-center gap-2.5">
          <FileText className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <h2 className="text-sm sm:text-base font-bold leading-tight">
              {printJob.mode === 'roster'
                ? `সদস্য তালিকা PDF প্রিভিউ (${toBanglaDigits(printJob.members.length)} জন)`
                : `ব্যক্তিগত তথ্য বিবরণী (PIMS) PDF (${toBanglaDigits(printJob.members.length)} জন)`}
            </h2>
            <p className="text-[11px] text-slate-300">
              সরাসরি .pdf ফাইল ডাউনলোড করুন অথবা প্রিন্ট দিন (Noto Sans Bengali)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadPdfFile}
            className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer shadow-sm"
          >
            {downloading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>PDF তৈরি হচ্ছে...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>PDF ডাউনলোড (.pdf)</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-600 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>প্রিন্ট / Save PDF</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-3 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>বন্ধ করুন</span>
          </button>
        </div>
      </div>

      {pdfError && (
        <div className="no-print bg-rose-900/90 text-rose-100 text-xs sm:text-sm font-semibold px-4 py-2 text-center border-b border-rose-700">
          {pdfError}
        </div>
      )}

      {/* Scrollable A4 Sheet Preview */}
      <div
        id="dupmpPdfScrollWrap"
        className="flex-1 overflow-auto p-4 sm:p-6 space-y-6"
      >
        <div ref={pagesContainerRef} className="space-y-6">
          {printJob.mode === 'roster' ? (
            <div className="w-full max-w-[794px] mx-auto rounded-xl shadow-2xl overflow-hidden bg-white">
              <div
                className="print-pims-page bg-white text-slate-900 w-full p-5 sm:p-6 box-border"
                style={{ fontFamily: "'Noto Sans Bengali', 'Plus Jakarta Sans', Arial, sans-serif" }}
              >
                <div className="flex items-center justify-between gap-4 pb-3 mb-4 border-b-2 border-blue-900">
                  <img
                    src={BRAND_LOGO_DATA_URL}
                    alt="DUPMP Logo"
                    className="w-14 h-14 rounded-full object-cover border border-amber-500 shrink-0"
                  />
                  <div className="text-center flex-1 min-w-0">
                    <h1 className="text-lg font-bold text-slate-900">
                      সদস্য তথ্য তালিকা (Server PDF Roster)
                    </h1>
                    <p className="text-xs font-semibold text-blue-900">
                      Dumki Upzila Police Member Portal (DUPMP) · পটুয়াখালী জেলা পুলিশ
                    </p>
                    <p className="text-[11px] text-slate-600">
                      মোট নির্বাচিত সদস্য: {toBanglaDigits(printJob.members.length)} জন · তারিখ: {todayText}
                    </p>
                  </div>
                  <div className="w-14 shrink-0" />
                </div>

                <table className="w-full text-[10px] border-collapse border border-slate-400 table-auto break-words">
                  <thead>
                    <tr className="bg-slate-200 text-slate-900">
                      <th className="border border-slate-400 py-1.5 px-1.5 text-center">ক্রমিক</th>
                      <th className="border border-slate-400 py-1.5 px-1.5 text-left">বিপি নং</th>
                      <th className="border border-slate-400 py-1.5 px-1.5 text-left">নাম</th>
                      <th className="border border-slate-400 py-1.5 px-1.5 text-left">পদবী</th>
                      <th className="border border-slate-400 py-1.5 px-1.5 text-left">কর্মস্থল</th>
                      <th className="border border-slate-400 py-1.5 px-1.5 text-left">মোবাইল</th>
                      <th className="border border-slate-400 py-1.5 px-1.5 text-center">রক্ত</th>
                      <th className="border border-slate-400 py-1.5 px-1.5 text-left">স্থায়ী ইউনিয়ন</th>
                    </tr>
                  </thead>
                  <tbody>
                    {printJob.members.map((m, idx) => (
                      <tr key={m.bpNumber}>
                        <td className="border border-slate-400 py-1.5 px-1.5 text-center">{toBanglaDigits(idx + 1)}</td>
                        <td className="border border-slate-400 py-1.5 px-1.5 font-mono font-bold">{m.bpNumber}</td>
                        <td className="border border-slate-400 py-1.5 px-1.5 font-semibold">{m.nameBn}</td>
                        <td className="border border-slate-400 py-1.5 px-1.5">{m.rank}</td>
                        <td className="border border-slate-400 py-1.5 px-1.5">
                          {m.mainUnit} — {m.unit}
                        </td>
                        <td className="border border-slate-400 py-1.5 px-1.5">{m.mobile}</td>
                        <td className="border border-slate-400 py-1.5 px-1.5 text-center font-bold">{m.bloodGroup || '-'}</td>
                        <td className="border border-slate-400 py-1.5 px-1.5">{normalizeDumkiUnion(m.permUnion)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            printJob.members.map((m) => {
              const permAddress = [
                m.permVillage ? `গ্রামঃ ${m.permVillage}` : '',
                `ইউনিয়নঃ ${normalizeDumkiUnion(m.permUnion)}`,
                `থানাঃ ${m.permThana}`,
                `জেলাঃ ${m.permDistrict}`
              ]
                .filter(Boolean)
                .join(', ');

              const presAddress = [
                m.presentUnion ? `ইউনিয়নঃ ${m.presentUnion}` : '',
                m.presentThana ? `থানাঃ ${m.presentThana}` : '',
                m.presentDistrict ? `জেলাঃ ${m.presentDistrict}` : ''
              ]
                .filter(Boolean)
                .join(', ');

              return (
                <div
                  key={m.bpNumber}
                  className="w-full max-w-[794px] mx-auto rounded-xl shadow-2xl overflow-hidden bg-white"
                >
                  <div
                    className="print-pims-page bg-white text-slate-900 w-full p-5 sm:p-6 box-border"
                    style={{ fontFamily: "'Noto Sans Bengali', 'Plus Jakarta Sans', Arial, sans-serif" }}
                  >
                    <div className="flex items-center justify-between gap-4 pb-3 mb-3 border-b-2 border-blue-900">
                      <img
                        src={BRAND_LOGO_DATA_URL}
                        alt="DUPMP Logo"
                        className="w-16 h-16 rounded-full object-cover border border-amber-500 shrink-0"
                      />
                      <div className="text-center flex-1 min-w-0">
                        <h1 className="text-lg font-bold text-slate-900">
                          ব্যক্তিগত তথ্য বিবরণী (PIMS)
                        </h1>
                        <p className="text-xs font-semibold text-blue-900">
                          Dumki Upzila Police Member Portal (DUPMP)
                        </p>
                        <p className="text-[11px] text-slate-600">
                          পটুয়াখালী জেলা পুলিশ · দুমকি উপজেলা · {todayText}
                        </p>
                      </div>
                      <MemberPhotoBox photoDataUrl={m.photoDataUrl} nameBn={m.nameBn} />
                    </div>

                    <table className="w-full text-[11px] border-collapse border border-slate-400 mb-3 table-fixed break-words">
                    <tbody>
                      <tr>
                        <td className="border border-slate-400 bg-slate-100 font-bold py-1.5 px-2 w-[20%]">নাম (বাংলা)</td>
                        <td className="border border-slate-400 py-1.5 px-2 w-[30%] font-semibold">{m.nameBn}</td>
                        <td className="border border-slate-400 bg-slate-100 font-bold py-1.5 px-2 w-[20%]">নাম (ইংরেজি)</td>
                        <td className="border border-slate-400 py-1.5 px-2 w-[30%]">{m.nameEn || '-'}</td>
                      </tr>
                      <tr>
                        <td className="border border-slate-400 bg-slate-100 font-bold py-1.5 px-2">বিপি নং (১০ ডিজিট)</td>
                        <td className="border border-slate-400 py-1.5 px-2 font-mono font-bold">{m.bpNumber}</td>
                        <td className="border border-slate-400 bg-slate-100 font-bold py-1.5 px-2">বর্তমান পদবী</td>
                        <td className="border border-slate-400 py-1.5 px-2">{m.rank}</td>
                      </tr>
                      <tr>
                        <td className="border border-slate-400 bg-slate-100 font-bold py-1.5 px-2">ব্রাশ নং</td>
                        <td className="border border-slate-400 py-1.5 px-2">{m.brushNo || '-'}</td>
                        <td className="border border-slate-400 bg-slate-100 font-bold py-1.5 px-2">অবস্থা</td>
                        <td className="border border-slate-400 py-1.5 px-2">{m.accountStatus}</td>
                      </tr>
                      <tr>
                        <td className="border border-slate-400 bg-slate-100 font-bold py-1.5 px-2">কর্মস্থল</td>
                        <td className="border border-slate-400 py-1.5 px-2">
                          {m.mainUnit} / {m.unit}
                        </td>
                        <td className="border border-slate-400 bg-slate-100 font-bold py-1.5 px-2">Sub-Unit</td>
                        <td className="border border-slate-400 py-1.5 px-2">{m.subUnit || '-'}</td>
                      </tr>
                      <tr>
                        <td className="border border-slate-400 bg-slate-100 font-bold py-1.5 px-2">চাকুরীতে যোগদান</td>
                        <td className="border border-slate-400 py-1.5 px-2">{m.recruitmentDate || '-'}</td>
                        <td className="border border-slate-400 bg-slate-100 font-bold py-1.5 px-2">চাকুরীর মেয়াদ</td>
                        <td className="border border-slate-400 py-1.5 px-2">{calcDurationText(m.recruitmentDate)}</td>
                      </tr>
                      <tr>
                        <td className="border border-slate-400 bg-slate-100 font-bold py-1.5 px-2">কর্মস্থলে যোগদান</td>
                        <td className="border border-slate-400 py-1.5 px-2">{m.unitJoinDate || '-'}</td>
                        <td className="border border-slate-400 bg-slate-100 font-bold py-1.5 px-2">স্বাভাবিক অবসর</td>
                        <td className="border border-slate-400 py-1.5 px-2">{calcRetirementDate(m.dob) || '-'}</td>
                      </tr>
                      <tr>
                        <td className="border border-slate-400 bg-slate-100 font-bold py-1.5 px-2">মোবাইল নং</td>
                        <td className="border border-slate-400 py-1.5 px-2">{m.mobile}</td>
                        <td className="border border-slate-400 bg-slate-100 font-bold py-1.5 px-2">রক্তের গ্রুপ / লিঙ্গ</td>
                        <td className="border border-slate-400 py-1.5 px-2">
                          {m.bloodGroup || '-'} · {m.gender}
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-slate-400 bg-slate-100 font-bold py-1.5 px-2">স্থায়ী ঠিকানা</td>
                        <td colSpan={3} className="border border-slate-400 py-1.5 px-2 font-semibold">
                          {permAddress}
                        </td>
                      </tr>
                      <tr>
                        <td className="border border-slate-400 bg-slate-100 font-bold py-1.5 px-2">বর্তমান ঠিকানা</td>
                        <td colSpan={3} className="border border-slate-400 py-1.5 px-2">
                          {presAddress || '-'}
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  {m.education && m.education.length > 0 && (
                    <div className="mb-3">
                      <div className="text-xs font-bold text-blue-900 mb-1">শিক্ষাগত যোগ্যতা</div>
                      <table className="w-full text-[11px] border-collapse border border-slate-400 table-fixed break-words">
                        <thead>
                          <tr className="bg-slate-100">
                            <th className="border border-slate-400 py-1 px-2 text-left">ডিগ্রী</th>
                            <th className="border border-slate-400 py-1 px-2 text-left">বিষয়</th>
                            <th className="border border-slate-400 py-1 px-2 text-left">প্রতিষ্ঠান</th>
                            <th className="border border-slate-400 py-1 px-2 text-left">বোর্ড</th>
                            <th className="border border-slate-400 py-1 px-2 text-left">সন</th>
                          </tr>
                        </thead>
                        <tbody>
                          {m.education.map((ed, i) => (
                            <tr key={i}>
                              <td className="border border-slate-400 py-1 px-2">{ed.degree || '-'}</td>
                              <td className="border border-slate-400 py-1 px-2">{ed.subject || '-'}</td>
                              <td className="border border-slate-400 py-1 px-2">{ed.institute || '-'}</td>
                              <td className="border border-slate-400 py-1 px-2">{ed.board || '-'}</td>
                              <td className="border border-slate-400 py-1 px-2">{ed.year || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {m.family && m.family.length > 0 && (
                    <div className="mb-3">
                      <div className="text-xs font-bold text-blue-900 mb-1">পারিবারিক তথ্য</div>
                      <table className="w-full text-[11px] border-collapse border border-slate-400 table-fixed break-words">
                        <thead>
                          <tr className="bg-slate-100">
                            <th className="border border-slate-400 py-1 px-2 text-left">সম্পর্ক</th>
                            <th className="border border-slate-400 py-1 px-2 text-left">নাম</th>
                            <th className="border border-slate-400 py-1 px-2 text-left">পেশা</th>
                            <th className="border border-slate-400 py-1 px-2 text-left">রক্ত</th>
                            <th className="border border-slate-400 py-1 px-2 text-left">মোবাইল</th>
                          </tr>
                        </thead>
                        <tbody>
                          {m.family.map((fm, i) => (
                            <tr key={i}>
                              <td className="border border-slate-400 py-1 px-2">{fm.relation || '-'}</td>
                              <td className="border border-slate-400 py-1 px-2">{fm.name || '-'}</td>
                              <td className="border border-slate-400 py-1 px-2">{fm.occupation || '-'}</td>
                              <td className="border border-slate-400 py-1 px-2">{fm.blood || '-'}</td>
                              <td className="border border-slate-400 py-1 px-2">{fm.mobile || '-'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {m.training && m.training.length > 0 && (
                    <div className="mb-3">
                      <div className="text-xs font-bold text-blue-900 mb-1">প্রশিক্ষণ তথ্য</div>
                      <table className="w-full text-[11px] border-collapse border border-slate-400 table-fixed break-words">
                        <thead>
                          <tr className="bg-slate-100">
                            <th className="border border-slate-400 py-1 px-2 text-left">ধরন</th>
                            <th className="border border-slate-400 py-1 px-2 text-left">প্রশিক্ষণের নাম</th>
                            <th className="border border-slate-400 py-1 px-2 text-left">প্রতিষ্ঠান</th>
                            <th className="border border-slate-400 py-1 px-2 text-left">সময়কাল</th>
                          </tr>
                        </thead>
                        <tbody>
                          {m.training.map((tr, i) => (
                            <tr key={i}>
                              <td className="border border-slate-400 py-1 px-2">{tr.type || '-'}</td>
                              <td className="border border-slate-400 py-1 px-2">{tr.name || '-'}</td>
                              <td className="border border-slate-400 py-1 px-2">{tr.institute || '-'}</td>
                              <td className="border border-slate-400 py-1 px-2">
                                {[tr.start, tr.end].filter(Boolean).join(' → ') || '-'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {m.experience && m.experience.length > 0 && (
                    <div className="mb-3">
                      <div className="text-xs font-bold text-blue-900 mb-1">পূর্ব অভিজ্ঞতা</div>
                      <table className="w-full text-[11px] border-collapse border border-slate-400 table-fixed break-words">
                        <thead>
                          <tr className="bg-slate-100">
                            <th className="border border-slate-400 py-1 px-2 text-left">বিষয়</th>
                            <th className="border border-slate-400 py-1 px-2 text-left">প্রতিষ্ঠান</th>
                            <th className="border border-slate-400 py-1 px-2 text-left">দেশ</th>
                            <th className="border border-slate-400 py-1 px-2 text-left">সময়কাল</th>
                          </tr>
                        </thead>
                        <tbody>
                          {m.experience.map((ex, i) => (
                            <tr key={i}>
                              <td className="border border-slate-400 py-1 px-2">{ex.subject || '-'}</td>
                              <td className="border border-slate-400 py-1 px-2">{ex.institute || '-'}</td>
                              <td className="border border-slate-400 py-1 px-2">{ex.country || '-'}</td>
                              <td className="border border-slate-400 py-1 px-2">
                                {[ex.start, ex.end].filter(Boolean).join(' → ') || '-'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
