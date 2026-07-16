'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Loader2, Download, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Compute grade from percentage
function getSubjectGrade(obtained: number, total: number): string {
  if (total === 0) return '-';
  const pct = (obtained / total) * 100;
  if (pct >= 85) return 'S';
  if (pct >= 75) return 'A';
  if (pct >= 65) return 'B';
  if (pct >= 55) return 'C';
  if (pct >= 50) return 'D';
  return 'F';
}

export default function MarksheetPrintPage({ params }: { params: Promise<{ id: string }> }) {
  const [sheet, setSheet] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchSheet = async () => {
      try {
        const resolvedParams = await params;
        const res = await fetch(`/api/admin/marksheets/${resolvedParams.id}`);
        if (!res.ok) throw new Error('Failed to load marksheet');
        const data = await res.json();
        setSheet(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchSheet();
  }, [params]);

  const handleDownloadPDF = async () => {
    if (!sheetRef.current) return;
    setDownloading(true);
    try {
      // Pre-fetch and patch CSS — html2canvas crashes on oklch/lab
      const patchCSS = (css: string) =>
        css
          .replace(/oklch\s*\([^)]*\)/g, '#888888')
          .replace(/\blab\s*\([^)]*\)/g, '#888888')
          .replace(/\bcolor\s*\(\s*display-p3[^)]*\)/g, '#888888')
          .replace(/\blch\s*\([^)]*\)/g, '#888888');

      const linkEls = Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'));
      const patchedCSSList: string[] = [];
      for (const link of linkEls) {
        try {
          const res = await fetch(link.href);
          const css = await res.text();
          patchedCSSList.push(patchCSS(css));
        } catch { /* ignore CORS errors */ }
      }
      const inlineStyles = Array.from(document.querySelectorAll('style'))
        .map(s => patchCSS(s.textContent || ''));

      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');

      const canvas = await html2canvas(sheetRef.current, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        onclone: (clonedDoc: Document) => {
          clonedDoc.querySelectorAll('link[rel="stylesheet"]').forEach(el => el.remove());
          clonedDoc.querySelectorAll('style').forEach(el => el.remove());
          [...patchedCSSList, ...inlineStyles].forEach(css => {
            const styleEl = clonedDoc.createElement('style');
            styleEl.textContent = css;
            clonedDoc.head.appendChild(styleEl);
          });
        },
      });

      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      pdf.addImage(imgData, 'JPEG', 0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight());

      const studentName = (sheet.studentName || sheet.user?.name || 'marksheet').replace(/\s+/g, '_');
      pdf.save(`${studentName}_marksheet.pdf`);
    } catch (e) {
      console.error('PDF generation failed:', e);
      alert('PDF generation failed. Please use the Print button instead (Ctrl+P → Save as PDF).');
    }
    setDownloading(false);
  };

  if (loading) return <div className="flex justify-center items-center h-screen"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>;
  if (error) return <div className="text-center text-red-500 mt-20">{error}</div>;
  if (!sheet) return <div className="text-center mt-20">Marksheet not found.</div>;

  const subjects: any[] = sheet.subjects || [];

  return (
    <div className="min-h-screen bg-gray-200 flex flex-col items-center py-10 print:py-0 print:bg-white">
      {/* Controls */}
      <div className="mb-6 flex gap-3 print:hidden items-center flex-wrap">
        <Button onClick={handleDownloadPDF} disabled={downloading} className="bg-green-600 hover:bg-green-700">
          {downloading
            ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating PDF...</>
            : <><Download className="w-4 h-4 mr-2" /> Download as PDF</>}
        </Button>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer className="w-4 h-4 mr-2" /> Print
        </Button>
        <span className="text-sm text-gray-500">PDF is captured exactly as shown.</span>
      </div>

      {/* A4 Marksheet */}
      <div
        ref={sheetRef}
        className="bg-white relative shadow-2xl print:shadow-none overflow-hidden"
        style={{ width: '210mm', minHeight: '297mm', padding: '14mm 16mm', fontFamily: '"Times New Roman", Times, serif' }}
      >
        {/* Outer blue border */}
        <div className="absolute inset-3 border-[7px] border-[#1a237e] pointer-events-none z-0" />
        {/* Inner gold border */}
        <div className="absolute inset-[20px] border-[2px] border-[#D4AF37] pointer-events-none z-0" />

        <div className="relative z-10 flex flex-col">

          {/* === HEADER === */}
          <div className="text-center mt-4">
            <h1 className="text-[20px] font-extrabold text-[#1a237e] tracking-[0.12em] uppercase">
              Statement of Marks
            </h1>
          </div>

          {/* Academy Logos + Name Row */}
          <div className="flex justify-between items-center px-4 mt-3">
            {/* Left: CCC-style SVG seal */}
            <svg width="80" height="80" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <path id="msTopArc" d="M 44 44 m -34,0 a 34,34 0 1,1 68,0" />
                <path id="msBottomArc" d="M 44 44 m -34,0 a 34,34 0 0,0 68,0" />
              </defs>
              <circle cx="44" cy="44" r="42" fill="#1a237e" stroke="#D4AF37" strokeWidth="2" />
              <circle cx="44" cy="44" r="36" fill="none" stroke="#D4AF37" strokeWidth="1" />
              <circle cx="44" cy="44" r="28" fill="white" />
              <text x="44" y="38" textAnchor="middle" fill="#1a237e" fontSize="12" fontWeight="bold" fontFamily="Times New Roman">M.C.A</text>
              <text fontSize="5.5" fontWeight="bold" fill="white" fontFamily="Arial" letterSpacing="0.5">
                <textPath href="#msTopArc" startOffset="5%">MAHAKALI COMPUTER ACADEMY</textPath>
              </text>
              <text x="44" y="50" textAnchor="middle" fill="#1a237e" fontSize="6" fontFamily="Arial">DEESA (B.K)</text>
              <text x="44" y="58" textAnchor="middle" fill="#1a237e" fontSize="5.5" fontFamily="Arial">GUJARAT</text>
              <text fontSize="5.5" fontWeight="bold" fill="white" fontFamily="Arial">
                <textPath href="#msBottomArc" startOffset="15%">• ESTABLISHED •</textPath>
              </text>
            </svg>

            {/* Center: Academy Info */}
            <div className="flex-1 flex flex-col items-center px-4 text-center">
              <h2 className="text-[20px] font-extrabold text-[#1a237e] leading-tight">
                MAHAKALI COMPUTER ACADEMY (M.C.A)
              </h2>
              <h3 className="text-[13px] font-bold italic text-gray-800 mt-0.5">
                A Unit Of MAHAKALI EDUCATION AND CHARITABLE TRUST
              </h3>
              <p className="text-[11px] italic text-gray-600 mt-0.5 leading-tight">
                (MCA is Providing the Computer Education of the People of Gujarat<br/>
                Who are Deprived of Computer Education)
              </p>
            </div>

            {/* Right: ISO Badge */}
            <svg width="80" height="80" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <path id="isoTopArcMs" d="M 44 44 m -34,0 a 34,34 0 1,1 68,0" />
                <path id="isoBottomArcMs" d="M 44 44 m -34,0 a 34,34 0 0,0 68,0" />
              </defs>
              <circle cx="44" cy="44" r="42" fill="#1a237e" stroke="#D4AF37" strokeWidth="2" />
              <circle cx="44" cy="44" r="36" fill="none" stroke="#D4AF37" strokeWidth="1" />
              <circle cx="44" cy="44" r="28" fill="white" />
              <text x="44" y="29" textAnchor="middle" fill="#1a237e" fontSize="6.5" fontWeight="bold" fontFamily="Arial">CERTIFIED</text>
              <text x="44" y="43" textAnchor="middle" fill="#1a237e" fontSize="18" fontWeight="bold" fontFamily="Arial">ISO</text>
              <text x="44" y="54" textAnchor="middle" fill="#1a237e" fontSize="8" fontWeight="bold" fontFamily="Arial">9001:2015</text>
              <text fontSize="5.5" fontWeight="bold" fill="white" fontFamily="Arial" letterSpacing="0.5">
                <textPath href="#isoTopArcMs" startOffset="12%">QUALITY MANAGEMENT</textPath>
              </text>
              <text fontSize="5.5" fontWeight="bold" fill="white" fontFamily="Arial">
                <textPath href="#isoBottomArcMs" startOffset="15%">SYSTEM CERTIFIED</textPath>
              </text>
            </svg>
          </div>

          {/* Address line */}
          <div className="mt-2 text-[10px] text-center text-gray-700 leading-snug border-t border-[#1a237e] pt-1.5">
            H.Office : 3rd Floor, Deepmit Complex, Opposite SwamiNarayan Temple Chandralok Road Deesa. 385535 (B.K) Gujarat.<br />
            Contact : 8160536944 &nbsp;|&nbsp; E-Mail: mahakalicomputer123@gmail.com
          </div>

          {/* === TITLE BANNER === */}
          <div className="mt-4 text-center">
            <div className="inline-block bg-[#1a237e] text-white px-12 py-1.5 text-[13px] font-bold tracking-[0.2em] uppercase" style={{ clipPath: 'polygon(10px 0%, calc(100% - 10px) 0%, 100% 50%, calc(100% - 10px) 100%, 10px 100%, 0% 50%)' }}>
              STATEMENT OF MARKS
            </div>
          </div>

          {/* === STUDENT INFO === */}
          <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-2 px-4 text-[13px]">
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-gray-600 w-36 flex-shrink-0">Student Name</span>
              <span className="font-bold text-[#1a237e] border-b border-gray-400 flex-1 text-center text-[15px]">
                {sheet.studentName || sheet.user?.name}
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-gray-600 w-24 flex-shrink-0">Course</span>
              <span className="font-bold text-[#1a237e] border-b border-gray-400 flex-1 text-center">
                {sheet.course?.name || sheet.course?.shortName}
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-gray-600 w-36 flex-shrink-0">Roll / Reg. No.</span>
              <span className="font-bold border-b border-gray-400 flex-1 text-center">
                {sheet.rollNumber}
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-gray-600 w-24 flex-shrink-0">Overall Grade</span>
              <span className="font-extrabold text-[18px] text-[#1a237e] border-b border-gray-400 flex-1 text-center">
                {sheet.grade}
              </span>
            </div>
          </div>

          {/* === MARKS TABLE === */}
          <div className="mt-6 px-4">
            <table className="w-full border-collapse border-2 border-[#1a237e] text-[13px]">
              <thead>
                <tr className="bg-[#1a237e] text-white">
                  <th className="border border-[#1a237e] px-4 py-2 text-left font-bold tracking-wide w-12">Sr. No.</th>
                  <th className="border border-[#1a237e] px-4 py-2 text-left font-bold tracking-wide">Subject / Description</th>
                  <th className="border border-[#1a237e] px-4 py-2 text-center font-bold tracking-wide w-28">Total Marks</th>
                  <th className="border border-[#1a237e] px-4 py-2 text-center font-bold tracking-wide w-28">Marks Obtained</th>
                  <th className="border border-[#1a237e] px-4 py-2 text-center font-bold tracking-wide w-20">Grade</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map((sub: any, idx: number) => {
                  const grade = getSubjectGrade(Number(sub.obtainedMarks), Number(sub.totalMarks));
                  return (
                    <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-blue-50'}>
                      <td className="border border-[#1a237e] px-4 py-2 text-center font-semibold">{idx + 1}</td>
                      <td className="border border-[#1a237e] px-4 py-2 font-semibold">{sub.description}</td>
                      <td className="border border-[#1a237e] px-4 py-2 text-center">{sub.totalMarks}</td>
                      <td className="border border-[#1a237e] px-4 py-2 text-center font-bold">{sub.obtainedMarks}</td>
                      <td className="border border-[#1a237e] px-4 py-2 text-center font-extrabold text-[#1a237e]">{grade}</td>
                    </tr>
                  );
                })}
                {/* Total row */}
                <tr className="bg-[#e8eaf6] font-bold">
                  <td className="border-2 border-[#1a237e] px-4 py-2 text-center" colSpan={2}>
                    TOTAL
                  </td>
                  <td className="border-2 border-[#1a237e] px-4 py-2 text-center text-[15px]">{sheet.totalMarks}</td>
                  <td className="border-2 border-[#1a237e] px-4 py-2 text-center text-[15px]">{sheet.obtainedMarks}</td>
                  <td className="border-2 border-[#1a237e] px-4 py-2 text-center text-[17px] text-[#1a237e] font-extrabold">{sheet.grade}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* === PERCENTAGE === */}
          <div className="mt-3 px-4 flex justify-between items-center text-[13px]">
            <div className="font-bold text-gray-700">
              Percentage Obtained:{' '}
              <span className="text-[#1a237e] text-[16px] font-extrabold">
                {sheet.totalMarks > 0
                  ? ((sheet.obtainedMarks / sheet.totalMarks) * 100).toFixed(2) + '%'
                  : '—'}
              </span>
            </div>
            <div className="font-bold text-gray-700">
              Result:{' '}
              <span className={`text-[16px] font-extrabold ${sheet.grade === 'F' ? 'text-red-600' : 'text-green-700'}`}>
                {sheet.grade === 'F' ? 'FAIL' : 'PASS'}
              </span>
            </div>
          </div>

          {/* === SYLLABUS NOTE === */}
          <div className="mt-5 px-4 text-[11px] font-bold text-gray-800 leading-snug">
            <p>
              Syllabus Contents according to : General Administration Department, Government of Gujarat<br/>
              CRR/10/2007/120320/G5, dtd. 13/08/2008, Sachivalay Gandhinagar.
            </p>
          </div>

          {/* === DATE === */}
          <div className="mt-3 px-4 text-[12px] font-bold text-gray-800">
            Date Of Issue : <span className="underline ml-2">{new Date().toLocaleDateString('en-GB')}</span>
          </div>

          {/* === ISO CERTIFIED LINE === */}
          <div className="mt-4 text-center text-[11px] font-bold text-gray-700">
            * AN ISO 9001:2015 CERTIFIED INSTITUTE *
          </div>

          {/* === FOOTER SIGNATURES === */}
          <div className="mt-6 px-8 flex justify-between items-end border-t border-dashed border-gray-300 pt-5">
            {/* Left stamp */}
            <div className="flex flex-col items-center">
              <svg width="90" height="90" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <path id="scTopArcMs" d="M 50 50 m -40,0 a 40,40 0 1,1 80,0" />
                  <path id="scBottomArcMs" d="M 50 50 m -40,0 a 40,40 0 0,0 80,0" />
                </defs>
                <circle cx="50" cy="50" r="48" fill="none" stroke="#1a237e" strokeWidth="2" />
                <circle cx="50" cy="50" r="42" fill="none" stroke="#1a237e" strokeWidth="1" />
                <text fontSize="7" fontWeight="bold" fill="#1a237e" fontFamily="Arial" letterSpacing="1">
                  <textPath href="#scTopArcMs" startOffset="5%">MAHAKALI COMPUTER ACADEMY</textPath>
                </text>
                <text x="50" y="44" textAnchor="middle" fill="#1a237e" fontSize="7" fontWeight="bold" fontFamily="Arial">STUDY</text>
                <text x="50" y="53" textAnchor="middle" fill="#1a237e" fontSize="7" fontWeight="bold" fontFamily="Arial">CENTER</text>
                <text x="50" y="62" textAnchor="middle" fill="#1a237e" fontSize="6" fontFamily="Arial">M.C.A</text>
                <text fontSize="6" fontWeight="bold" fill="#1a237e" fontFamily="Arial">
                  <textPath href="#scBottomArcMs" startOffset="12%">DEESA (B.K) GUJARAT</textPath>
                </text>
              </svg>
              <div className="h-10 border-b-2 border-black w-28 mt-1 flex items-end justify-center pb-1 italic text-gray-300 text-xs">(Signature)</div>
              <p className="font-bold text-[12px] mt-1">(Study Center)</p>
              <p className="text-[11px]">Mahakali Computer Academy</p>
            </div>

            {/* Right seal */}
            <div className="flex flex-col items-center">
              <svg width="90" height="90" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <path id="mectTopArcMs" d="M 50 50 m -40,0 a 40,40 0 1,1 80,0" />
                  <path id="mectBottomArcMs" d="M 50 50 m -40,0 a 40,40 0 0,0 80,0" />
                </defs>
                <circle cx="50" cy="50" r="48" fill="none" stroke="#1a237e" strokeWidth="2" />
                <circle cx="50" cy="50" r="42" fill="none" stroke="#1a237e" strokeWidth="1" />
                <text fontSize="7" fontWeight="bold" fill="#1a237e" fontFamily="Arial" letterSpacing="0.8">
                  <textPath href="#mectTopArcMs" startOffset="5%">Mahakali Education And Charitable</textPath>
                </text>
                <text x="50" y="38" textAnchor="middle" fill="#1a237e" fontSize="6" fontFamily="Arial">Reg. No.</text>
                <text x="50" y="46" textAnchor="middle" fill="#1a237e" fontSize="6.5" fontWeight="bold" fontFamily="Arial">F/7177/B.K.</text>
                <text x="50" y="54" textAnchor="middle" fill="#1a237e" fontSize="6.5" fontWeight="bold" fontFamily="Arial">GUJ/7077/B.K.</text>
                <text x="50" y="62" textAnchor="middle" fill="#1a237e" fontSize="6" fontFamily="Arial">Dt.28-11-2025</text>
                <text x="50" y="70" textAnchor="middle" fill="#1a237e" fontSize="6.5" fontWeight="bold" fontFamily="Arial">MECT</text>
                <text fontSize="6" fontWeight="bold" fill="#1a237e" fontFamily="Arial">
                  <textPath href="#mectBottomArcMs" startOffset="18%">Trust • Deesa • Gujarat</textPath>
                </text>
              </svg>
              <div className="h-10 border-b-2 border-black w-28 mt-1 flex items-end justify-center pb-1 italic text-gray-300 text-xs">(Signature)</div>
              <p className="font-bold text-[12px] mt-1">Authorised Signatory</p>
            </div>
          </div>

          {/* Grade Legend */}
          <div className="mt-5 text-center text-[11px] font-bold text-gray-800 pb-4">
            -: Legend of Grades :-<br/>
            S: 85% and above &nbsp; A: 75%–84% &nbsp; B: 65%–74% &nbsp; C: 55%–64% &nbsp; D: 50%–54% &nbsp; F: Below 50%
          </div>

        </div>
      </div>
    </div>
  );
}
