'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Loader2, Printer, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

// CCC Circular Seal (like in reference photo - circular badge with text around ring)
function CCCSeal() {
  return (
    <svg width="88" height="88" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <path id="topArc" d="M 44 44 m -34,0 a 34,34 0 1,1 68,0" />
        <path id="bottomArc" d="M 44 44 m -34,0 a 34,34 0 0,0 68,0" />
      </defs>
      {/* Outer ring */}
      <circle cx="44" cy="44" r="42" fill="#1a237e" stroke="#D4AF37" strokeWidth="2" />
      <circle cx="44" cy="44" r="36" fill="none" stroke="#D4AF37" strokeWidth="1" />
      {/* Inner white circle */}
      <circle cx="44" cy="44" r="28" fill="white" />
      {/* CCC text in center */}
      <text x="44" y="38" textAnchor="middle" fill="#1a237e" fontSize="14" fontWeight="bold" fontFamily="Times New Roman">CCC</text>
      {/* Circular text top */}
      <text fontSize="5.5" fontWeight="bold" fill="white" fontFamily="Arial" letterSpacing="0.5">
        <textPath href="#topArc" startOffset="5%">COURSE ON COMPUTER CONCEPTS</textPath>
      </text>
      {/* Circular text bottom */}
      <text fontSize="5.5" fontWeight="bold" fill="white" fontFamily="Arial" letterSpacing="1">
        <textPath href="#bottomArc" startOffset="10%">• CCC • CCC •</textPath>
      </text>
      {/* decorative dots */}
      <text x="44" y="50" textAnchor="middle" fill="#1a237e" fontSize="7" fontFamily="Arial">MAHAKALI</text>
      <text x="44" y="58" textAnchor="middle" fill="#1a237e" fontSize="6" fontFamily="Arial">COMPUTER</text>
    </svg>
  );
}

// ISO 9001:2015 Badge
function ISOBadge() {
  return (
    <svg width="88" height="88" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <path id="isoTopArc" d="M 44 44 m -34,0 a 34,34 0 1,1 68,0" />
        <path id="isoBottomArc" d="M 44 44 m -34,0 a 34,34 0 0,0 68,0" />
      </defs>
      <circle cx="44" cy="44" r="42" fill="#1a237e" stroke="#D4AF37" strokeWidth="2" />
      <circle cx="44" cy="44" r="36" fill="none" stroke="#D4AF37" strokeWidth="1" />
      <circle cx="44" cy="44" r="28" fill="white" />
      {/* CERTIFIED text at top inside */}
      <text x="44" y="29" textAnchor="middle" fill="#1a237e" fontSize="6.5" fontWeight="bold" fontFamily="Arial">CERTIFIED</text>
      {/* ISO big text */}
      <text x="44" y="43" textAnchor="middle" fill="#1a237e" fontSize="18" fontWeight="bold" fontFamily="Arial">ISO</text>
      {/* 9001:2015 */}
      <text x="44" y="54" textAnchor="middle" fill="#1a237e" fontSize="8" fontWeight="bold" fontFamily="Arial">9001:2015</text>
      {/* Arc text */}
      <text fontSize="5.5" fontWeight="bold" fill="white" fontFamily="Arial" letterSpacing="0.5">
        <textPath href="#isoTopArc" startOffset="12%">QUALITY MANAGEMENT</textPath>
      </text>
      <text fontSize="5.5" fontWeight="bold" fill="white" fontFamily="Arial">
        <textPath href="#isoBottomArc" startOffset="15%">SYSTEM CERTIFIED</textPath>
      </text>
    </svg>
  );
}

// Study Center Circular Stamp
function StudyCenterStamp() {
  return (
    <svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <path id="scTopArc" d="M 50 50 m -40,0 a 40,40 0 1,1 80,0" />
        <path id="scBottomArc" d="M 50 50 m -40,0 a 40,40 0 0,0 80,0" />
        <path id="scMidArc" d="M 50 50 m -30,0 a 30,30 0 1,1 60,0" />
      </defs>
      <circle cx="50" cy="50" r="48" fill="none" stroke="#1a237e" strokeWidth="2" />
      <circle cx="50" cy="50" r="42" fill="none" stroke="#1a237e" strokeWidth="1" />
      {/* Top text */}
      <text fontSize="7" fontWeight="bold" fill="#1a237e" fontFamily="Arial" letterSpacing="1">
        <textPath href="#scTopArc" startOffset="5%">MAHAKALI COMPUTER ACADEMY</textPath>
      </text>
      {/* Center */}
      <text x="50" y="44" textAnchor="middle" fill="#1a237e" fontSize="7" fontWeight="bold" fontFamily="Arial">STUDY</text>
      <text x="50" y="53" textAnchor="middle" fill="#1a237e" fontSize="7" fontWeight="bold" fontFamily="Arial">CENTER</text>
      <text x="50" y="62" textAnchor="middle" fill="#1a237e" fontSize="6" fontFamily="Arial">M.C.A</text>
      {/* Bottom text */}
      <text fontSize="6" fontWeight="bold" fill="#1a237e" fontFamily="Arial">
        <textPath href="#scBottomArc" startOffset="12%">DEESA (B.K) GUJARAT</textPath>
      </text>
    </svg>
  );
}

// MECT Trust Seal (right side)
function MECTSeal() {
  return (
    <svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <path id="mectTopArc" d="M 50 50 m -40,0 a 40,40 0 1,1 80,0" />
        <path id="mectBottomArc" d="M 50 50 m -40,0 a 40,40 0 0,0 80,0" />
      </defs>
      <circle cx="50" cy="50" r="48" fill="none" stroke="#1a237e" strokeWidth="2" />
      <circle cx="50" cy="50" r="42" fill="none" stroke="#1a237e" strokeWidth="1" />
      <text fontSize="7" fontWeight="bold" fill="#1a237e" fontFamily="Arial" letterSpacing="0.8">
        <textPath href="#mectTopArc" startOffset="5%">Mahakali Education And Charitable</textPath>
      </text>
      <text x="50" y="38" textAnchor="middle" fill="#1a237e" fontSize="6" fontFamily="Arial">Reg. No.</text>
      <text x="50" y="46" textAnchor="middle" fill="#1a237e" fontSize="6.5" fontWeight="bold" fontFamily="Arial">F/7177/B.K.</text>
      <text x="50" y="54" textAnchor="middle" fill="#1a237e" fontSize="6.5" fontWeight="bold" fontFamily="Arial">GUJ/7077/B.K.</text>
      <text x="50" y="62" textAnchor="middle" fill="#1a237e" fontSize="6" fontFamily="Arial">Dt.28-11-2025</text>
      <text x="50" y="70" textAnchor="middle" fill="#1a237e" fontSize="6.5" fontWeight="bold" fontFamily="Arial">MECT</text>
      <text fontSize="6" fontWeight="bold" fill="#1a237e" fontFamily="Arial">
        <textPath href="#mectBottomArc" startOffset="18%">Trust • Deesa • Gujarat</textPath>
      </text>
    </svg>
  );
}

export default function CertificatePrintPage({ params }: { params: Promise<{ id: string }> }) {
  const [cert, setCert] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const certRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchCert = async () => {
      try {
        const resolvedParams = await params;
        const res = await fetch(`/api/admin/certificates/${resolvedParams.id}`);
        if (!res.ok) throw new Error('Failed to load certificate');
        const data = await res.json();
        setCert(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchCert();
  }, [params]);

  if (loading) return <div className="flex justify-center items-center h-screen"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>;
  if (error) return <div className="text-center text-red-500 mt-20">{error}</div>;
  if (!cert) return <div className="text-center mt-20">Certificate not found.</div>;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const handleDownloadPDF = async () => {
    if (!certRef.current) return;
    setDownloading(true);
    try {
      // STEP 1: Pre-fetch all external CSS and strip unsupported color functions.
      // html2canvas internally fetches <link> stylesheets and crashes on oklch/lab/color(display-p3).
      // We pre-fetch them here (async), strip bad colors, then inject patched CSS in onclone.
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
        } catch {
          // Ignore fetch errors for cross-origin stylesheets
        }
      }

      // Also patch existing inline <style> tags
      const inlineStyles = Array.from(document.querySelectorAll('style'))
        .map(s => patchCSS(s.textContent || ''));

      const html2canvas = (await import('html2canvas')).default;
      const jsPDF = (await import('jspdf')).jsPDF;

      // STEP 2: Capture with html2canvas, swapping out all stylesheets in onclone
      const canvas = await html2canvas(certRef.current, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
        onclone: (clonedDoc: Document) => {
          // Remove ALL external link stylesheets (prevents html2canvas fetching them again)
          clonedDoc.querySelectorAll('link[rel="stylesheet"]').forEach(el => el.remove());
          // Remove ALL inline style tags
          clonedDoc.querySelectorAll('style').forEach(el => el.remove());
          // Inject our pre-fetched, patched stylesheets
          [...patchedCSSList, ...inlineStyles].forEach(css => {
            const styleEl = clonedDoc.createElement('style');
            styleEl.textContent = css;
            clonedDoc.head.appendChild(styleEl);
          });
        },
      });

      // STEP 3: Export as A4 PDF
      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      pdf.addImage(imgData, 'JPEG', 0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight());

      const studentName = (cert.studentName || cert.user?.name || 'certificate').replace(/\s+/g, '_');
      pdf.save(`${studentName}_certificate.pdf`);
    } catch (e) {
      console.error('PDF generation failed:', e);
      alert('PDF generation failed. Please try using the Print button instead (Ctrl+P → Save as PDF).');
    }
    setDownloading(false);
  };


  return (
    <div className="min-h-screen bg-gray-200 flex flex-col items-center py-10 print:py-0 print:bg-white">
      {/* Controls - hidden on print */}
      <div className="mb-6 flex gap-3 print:hidden items-center flex-wrap">
        <Button onClick={handleDownloadPDF} disabled={downloading} className="bg-green-600 hover:bg-green-700">
          {downloading
            ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating PDF...</>
            : <><Download className="w-4 h-4 mr-2" /> Download as PDF</>}
        </Button>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer className="w-4 h-4 mr-2" /> Print
        </Button>
        <span className="text-sm text-gray-500">
          PDF download captures the certificate exactly as shown.
        </span>
      </div>

      {/* A4 Certificate */}
      <div
        ref={certRef}
        className="bg-white relative shadow-2xl print:shadow-none overflow-hidden"
        style={{ width: '210mm', minHeight: '297mm', padding: '12mm 14mm', fontFamily: '"Times New Roman", Times, serif' }}
      >
        {/* Outer blue border */}
        <div className="absolute inset-3 border-[7px] border-[#1a237e] pointer-events-none z-0" />
        {/* Inner gold border */}
        <div className="absolute inset-[20px] border-[2px] border-[#D4AF37] pointer-events-none z-0" />

        <div className="relative z-10 flex flex-col text-center">

          {/* === HEADER === */}
          <div className="mt-6 mb-1">
            <h1 className="text-[20px] font-extrabold text-[#1a237e] tracking-[0.12em] leading-tight uppercase">
              Course on Computer Concepts
            </h1>
          </div>

          {/* Logo row */}
          <div className="flex justify-between items-center px-4 mt-1">
            {/* Left: CCC Seal */}
            <CCCSeal />

            {/* Center: Academy info */}
            <div className="flex-1 flex flex-col items-center px-4">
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
            <ISOBadge />
          </div>

          {/* Address */}
          <div className="mt-2 text-[10.5px] text-gray-700 leading-snug px-8 border-t border-[#1a237e] pt-2">
            MCA is initiated by the M.E.C.T. Org. has been Registered by the Government Of Gujarat
            under the B.P.T.Act 29.1950 &amp; So .Act .21 1860 Vide Reg .No F/7177/B.K.Guj/7077)<br/>
            H.Office : 3rd Floor, Deepmit Complex, Opposite SwamiNarayan Temple Chandralok Road Deesa. 385535 (B.K) Gujarat.<br/>
            For Verification Contact us : 8160536944, E-Mail: mahakalicomputer123@gmail.com
          </div>

          {/* Serial No */}
          <div className="text-left text-[13px] font-bold mt-2 pl-2">
            Serial No. <span className="underline">{cert.serialNo}</span>
          </div>

          {/* === CERTIFICATE TITLE === */}
          <div className="mt-3 flex flex-col items-center">
            {/* Decorative flourish */}
            <div className="text-[#1a237e] text-2xl mb-1">✦ ✦ ✦</div>
            <h1 style={{ fontSize: '52px', fontWeight: '900', color: '#1a237e', letterSpacing: '6px', lineHeight: 1.1, fontFamily: '"Times New Roman", serif' }}>
              CERTIFICATE
            </h1>
            <p className="text-[16px] text-gray-700 tracking-[0.3em] uppercase mt-0.5">Of Completion</p>
            <div className="mt-2 bg-[#1a237e] text-white px-10 py-1.5 text-[12px] font-bold tracking-[0.2em] uppercase" style={{ clipPath: 'polygon(8px 0%, calc(100% - 8px) 0%, 100% 50%, calc(100% - 8px) 100%, 8px 100%, 0% 50%)' }}>
              {cert.course?.name || 'COURSE ON COMPUTER CONCEPTS'}
            </div>
          </div>

          {/* === RECIPIENT === */}
          <div className="mt-4 flex flex-col items-center">
            <p className="text-[15px] italic text-gray-700">This is to Certify that</p>

            <div className="mt-2 relative inline-block">
              <h2 style={{ fontSize: '32px', fontStyle: 'italic', fontWeight: 'bold', fontFamily: '"Times New Roman", serif', color: '#111', borderBottom: '2px solid #888', paddingBottom: '4px', paddingLeft: '32px', paddingRight: '32px' }}>
                {cert.studentName || cert.user?.name}
              </h2>
            </div>

            <div className="mt-4 text-[14px] leading-relaxed text-gray-800 px-10">
              has been awarded with Registration No.{' '}
              <span className="font-bold">{cert.registrationNo}</span><br/>
              the Certificate of Mahakali Computer Academy<br/>
              Literacy Programme {cert.course?.name || 'Course on Computer Concepts'} for having<br/>
              duly completed the prescribed requirements by the Government of<br/>
              Gujarat vide its resolution
            </div>

            <div className="mt-4 text-[17px] font-bold italic text-gray-900 leading-relaxed">
              Course During {formatDate(cert.startDate)} to {formatDate(cert.endDate)}<br/>
              Duration {cert.duration}<br/>
              and obtained the Grade &ldquo;{cert.grade}&rdquo;
            </div>

            <div className="mt-3 text-[16px] font-bold text-[#1a237e]">
              -: Conducted by :-<br/>
              MAHAKALI COMPUTER ACADEMY (M.C.A)
            </div>
          </div>

          {/* === BOTTOM INFO + MARKS TABLE === */}
          <div className="mt-4 flex justify-between items-end px-2">
            {/* Left: Syllabus & Date */}
            <div className="text-left text-[11px] font-bold text-gray-800 leading-snug w-[48%]">
              <p>
                syllabus Contents according to :<br/>
                General Administration Department<br/>
                Government of Gujarat<br/>
                CRR/10/2007/120320/G5,dtd .13/08/2008<br/>
                Sachivalay Gandhinagar.
              </p>
              <p className="mt-4 text-[12px]">
                Date Of Issue{' '}
                <span className="underline ml-2">
                  {new Date(cert.issueDate).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                </span>
              </p>
            </div>

            {/* Right: Marks Table */}
            <div className="w-[48%] flex justify-end">
              {cert.marksheet && (
                <div className="border-2 border-gray-800 overflow-hidden w-full max-w-[220px]">
                  <table className="w-full text-[11.5px] border-collapse text-center">
                    <thead>
                      <tr>
                        <th colSpan={3} className="border-b-2 border-gray-800 py-1 bg-gray-100 font-bold tracking-wide text-[12px]">
                          Statement of Marks
                        </th>
                      </tr>
                      <tr className="border-b border-gray-800 bg-gray-50 font-bold">
                        <td className="py-1 px-2 border-r border-gray-800 text-left">Description</td>
                        <td className="py-1 px-1 border-r border-gray-800">Total Marks</td>
                        <td className="py-1 px-1">Obtained</td>
                      </tr>
                    </thead>
                    <tbody>
                      {(cert.marksheet.subjects || []).map((sub: any, idx: number) => (
                        <tr key={idx} className="border-b border-gray-800">
                          <td className="py-1 px-2 border-r border-gray-800 text-left">{sub.description}</td>
                          <td className="py-1 border-r border-gray-800">{sub.totalMarks}</td>
                          <td className="py-1">{sub.obtainedMarks}</td>
                        </tr>
                      ))}
                      <tr className="bg-gray-100 font-bold">
                        <td className="py-1 px-2 border-r border-gray-800 text-left">Total</td>
                        <td className="py-1 border-r border-gray-800">{cert.marksheet.totalMarks}</td>
                        <td className="py-1">{cert.marksheet.obtainedMarks}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="text-[11px] font-bold text-center mt-3">
            * AN ISO 9001:2015 CERTIFIED INSTITUTE *
          </div>

          {/* === FOOTER: Stamps, Logos, Signature === */}
          <div className="mt-3 border-t border-dashed border-gray-400 pt-3 flex justify-between items-end px-4">
            {/* Left: Study center stamp + signature */}
            <div className="flex flex-col items-center">
              <StudyCenterStamp />
              <div className="mt-1 h-10 border-b-2 border-black w-28 flex items-end justify-center pb-1 text-xs italic text-gray-400">
                (Signature)
              </div>
              <p className="font-bold text-[12px] mt-1">(Study Center)</p>
              <p className="text-[11px]">Mahakali Computer Academy</p>
            </div>

            {/* Center: Logos */}
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-3">
                {/* ISO 9001 Logo */}
                <svg width="38" height="38" viewBox="0 0 38 38" xmlns="http://www.w3.org/2000/svg">
                  <rect x="1" y="1" width="36" height="36" rx="3" fill="#1a237e" />
                  <text x="19" y="13" textAnchor="middle" fill="white" fontSize="7" fontWeight="bold" fontFamily="Arial">ISO</text>
                  <text x="19" y="21" textAnchor="middle" fill="white" fontSize="6" fontFamily="Arial">9001</text>
                  <rect x="4" y="23" width="30" height="1" fill="#D4AF37" />
                  <text x="19" y="31" textAnchor="middle" fill="white" fontSize="5" fontFamily="Arial">CERTIFIED</text>
                </svg>

                {/* MSME Logo */}
                <svg width="38" height="38" viewBox="0 0 38 38" xmlns="http://www.w3.org/2000/svg">
                  <rect x="1" y="1" width="36" height="36" rx="3" fill="#f57f17" />
                  <text x="19" y="15" textAnchor="middle" fill="white" fontSize="8" fontWeight="bold" fontFamily="Arial">MSME</text>
                  <text x="19" y="25" textAnchor="middle" fill="white" fontSize="5" fontFamily="Arial">MINISTRY</text>
                  <text x="19" y="32" textAnchor="middle" fill="white" fontSize="4.5" fontFamily="Arial">OF INDIA</text>
                </svg>

                {/* Digital India */}
                <svg width="50" height="38" viewBox="0 0 50 38" xmlns="http://www.w3.org/2000/svg">
                  <rect x="1" y="1" width="48" height="36" rx="3" fill="white" stroke="#1565c0" strokeWidth="1.5" />
                  <text x="25" y="14" textAnchor="middle" fill="#1565c0" fontSize="7" fontWeight="bold" fontFamily="Arial">Digital</text>
                  <text x="25" y="24" textAnchor="middle" fill="#e53935" fontSize="7" fontWeight="bold" fontFamily="Arial">India</text>
                  <rect x="5" y="27" width="40" height="2" fill="#1565c0" rx="1" />
                  <text x="25" y="34" textAnchor="middle" fill="#666" fontSize="5" fontFamily="Arial">digitalindia.gov.in</text>
                </svg>

                {/* Skill India */}
                <svg width="50" height="38" viewBox="0 0 50 38" xmlns="http://www.w3.org/2000/svg">
                  <rect x="1" y="1" width="48" height="36" rx="3" fill="#1565c0" />
                  <text x="25" y="15" textAnchor="middle" fill="white" fontSize="7" fontWeight="bold" fontFamily="Arial">Skill</text>
                  <text x="25" y="25" textAnchor="middle" fill="#FFD600" fontSize="7" fontWeight="bold" fontFamily="Arial">India</text>
                  <text x="25" y="33" textAnchor="middle" fill="white" fontSize="4.5" fontFamily="Arial">skillindia.gov.in</text>
                </svg>
              </div>
            </div>

            {/* Right: MECT seal + Authorized Signatory */}
            <div className="flex flex-col items-center">
              <MECTSeal />
              <div className="mt-1 h-10 border-b-2 border-black w-28 flex items-end justify-center pb-1 text-xs italic text-gray-400">
                (Signature)
              </div>
              <p className="font-bold text-[12px] mt-1">Authorised Signatory</p>
            </div>
          </div>

          {/* Legend */}
          <div className="text-[10.5px] font-bold text-center mt-2 mb-2 text-gray-800">
            -: Legend of Grades :-<br/>
            S.85% and over &nbsp; A:75%-84% &nbsp; B:65%-74% &nbsp; C:55%-64% &nbsp; D:50%-54%
          </div>

        </div>
      </div>
    </div>
  );
}
