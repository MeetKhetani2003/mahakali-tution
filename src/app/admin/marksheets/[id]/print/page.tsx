'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Loader2, Download, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { QRCodeSVG } from 'qrcode.react';

export default function MarksheetPrintPage({ params }: { params: Promise<{ id: string }> }) {
  const [sheet, setSheet] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [verifyUrl, setVerifyUrl] = useState('');
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchSheet = async () => {
      try {
        const resolvedParams = await params;
        if (typeof window !== 'undefined') {
          setVerifyUrl(`${window.location.origin}/marksheets/${resolvedParams.id}/print`);
        }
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
      // @ts-ignore
      const html2pdf = (await import('html2pdf.js')).default;
      
      const originalScrollY = window.scrollY;
      window.scrollTo(0, 0);
      await new Promise(resolve => setTimeout(resolve, 300));

      const studentName = (sheet.studentName || sheet.user?.name || 'marksheet').replace(/\s+/g, '_');

      const opt = {
        margin: 0,
        filename: `${studentName}_marksheet.pdf`,
        image: { type: 'jpeg' as const, quality: 1.0 },
        html2canvas: { 
          scale: 2, 
          useCORS: true,
          logging: false,
          scrollY: 0,
          scrollX: 0
        },
        jsPDF: { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const }
      };

      const el = sheetRef.current;
      const oldShadow = el.style.boxShadow;
      const oldMargin = el.style.margin;
      el.style.boxShadow = 'none';
      el.style.margin = '0';

      await html2pdf().set(opt).from(el).save();

      el.style.boxShadow = oldShadow;
      el.style.margin = oldMargin;
      window.scrollTo(0, originalScrollY);

    } catch (e) {
      console.error('PDF generation failed:', e);
      alert('PDF generation failed. Please use the Print button instead (Ctrl+P → Save as PDF).');
    }
    setDownloading(false);
  };

  if (loading) return <div className="flex justify-center items-center h-screen"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>;
  if (error) return <div className="text-center text-red-500 mt-20">{error}</div>;
  if (!sheet) return <div className="text-center mt-20">Marksheet not found.</div>;

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };
  
  const formatMonthYear = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const studentName = sheet.studentName || sheet.user?.name || '';
  const courseName = sheet.course?.name || sheet.course?.shortName || '';
  
  const theorySub = (sheet.subjects || []).find((s: any) => s.description.toLowerCase().includes('theory')) || { obtainedMarks: 0 };
  const practicalSub = (sheet.subjects || []).find((s: any) => s.description.toLowerCase().includes('practical')) || { obtainedMarks: 0 };
  const percentage = sheet.totalMarks > 0 ? ((sheet.obtainedMarks / sheet.totalMarks) * 100).toFixed(2) : '00.00';
  
  const subjectsCovered = (sheet.subjectsCovered || 'Basics Of Computer, Window, Ms Office, Trouble Shooting, Internet, Typing').split(',');

  return (
    <div className="min-h-screen bg-gray-200 flex flex-col items-center py-10 print:py-0 print:bg-white">
      <div className="mb-6 flex gap-3 print:hidden items-center flex-wrap">
        <Button onClick={handleDownloadPDF} disabled={downloading} className="bg-green-600 hover:bg-green-700">
          {downloading
            ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating PDF...</>
            : <><Download className="w-4 h-4 mr-2" /> Download as PDF</>}
        </Button>
        <Button variant="outline" onClick={() => window.print()}>
          <Printer className="w-4 h-4 mr-2" /> Print
        </Button>
      </div>

      <div
        ref={sheetRef}
        className="bg-white relative shadow-2xl print:shadow-none"
        style={{
          width: '794px',
          height: '1123px',
          fontFamily: '"Arial", sans-serif',
          margin: '0 auto',
          position: 'relative',
          padding: '25px',
          boxSizing: 'border-box'
        }}
      >
        {/* Watermark Logo */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', pointerEvents: 'none', opacity: 0.05, zIndex: 1 }}>
          <img src="/logo.png" style={{ width: '600px', height: '600px', objectFit: 'contain' }} />
        </div>

        {/* Borders */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, border: '15px solid #1a237e', pointerEvents: 'none', zIndex: 2 }} />
        <div style={{ position: 'absolute', top: '18px', left: '18px', right: '18px', bottom: '18px', border: '2px solid #1a237e', pointerEvents: 'none', zIndex: 3 }} />

        {/* Content Container */}
        <div style={{ position: 'relative', zIndex: 10, padding: '10px 15px', display: 'flex', flexDirection: 'column', height: '100%' }}>
          
          {/* TOP HEADER */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {/* Logo Left */}
            <div style={{ width: '130px', display: 'flex', justifyContent: 'center' }}>
              <img src="/logo.png" alt="Logo" style={{ width: '115px', height: 'auto', objectFit: 'contain' }} />
            </div>

            {/* Header Text */}
            <div style={{ flex: 1, textAlign: 'center', color: '#1a237e', lineHeight: '1.2' }}>
              <div style={{ fontSize: '13px', fontWeight: 'bold' }}>A Unit Of MAHAKALI EDUCATION AND CHARITABLE TRUST</div>
              <div style={{ fontSize: '11px', color: '#111', fontWeight: 'bold', marginTop: '2px' }}>(MCA is Providing the Computer Education of the People of Gujarat</div>
              <div style={{ fontSize: '12px', fontWeight: 'bold' }}>Who are Deprived Of Computer Education) .</div>
              <div style={{ fontSize: '9px', color: '#111', marginTop: '4px' }}>MCA is initiated by the M.E.C.T. Org . has been Registered by the Government Of Gujarat</div>
              <div style={{ fontSize: '9px', color: '#111' }}>under the B.P.T.Act 29.1950 &amp; So .Act .21 1860 Vide Reg .No F/7177/B.K.Guj/7077)</div>
              <div style={{ fontSize: '9px', color: '#111' }}>H.Office : 3rd Floor , Deepmit Complex ,Opposite SwamiNarayan Temple Chandralok Road Deesa . 385535 (B.K) Gujarat.</div>
              <div style={{ fontSize: '9px', color: '#111' }}>For Verification Contact us :8160536944,E-Mail:mahakalicomputer123@gmail.com</div>
            </div>

            {/* ISO Logo Right */}
            <div style={{ width: '130px', display: 'flex', justifyContent: 'center' }}>
              <svg width="100" height="100" viewBox="0 0 88 88" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <path id="isoTop" d="M 44 44 m -34,0 a 34,34 0 1,1 68,0" />
                  <path id="isoBot" d="M 44 44 m -34,0 a 34,34 0 0,0 68,0" />
                </defs>
                <circle cx="44" cy="44" r="42" fill="#1a237e" stroke="#1a237e" strokeWidth="2" />
                <circle cx="44" cy="44" r="36" fill="none" stroke="#fff" strokeWidth="1" />
                <circle cx="44" cy="44" r="28" fill="white" />
                <text x="44" y="29" textAnchor="middle" fill="#1a237e" fontSize="6.5" fontWeight="bold">CERTIFIED</text>
                <text x="44" y="43" textAnchor="middle" fill="#1a237e" fontSize="18" fontWeight="bold">ISO</text>
                <text x="44" y="54" textAnchor="middle" fill="#1a237e" fontSize="8" fontWeight="bold">9001:2015</text>
                <text fontSize="5.5" fontWeight="bold" fill="white" letterSpacing="0.5"><textPath href="#isoTop" startOffset="12%">QUALITY MANAGEMENT</textPath></text>
                <text fontSize="5.5" fontWeight="bold" fill="white"><textPath href="#isoBot" startOffset="15%">SYSTEM CERTIFIED</textPath></text>
              </svg>
            </div>
          </div>

          {/* MARKSHEET TITLE */}
          <div style={{ textAlign: 'center', marginTop: '5px', marginBottom: '10px' }}>
            <span style={{ fontSize: '26px', fontWeight: 'bold', color: '#1a237e', display: 'inline-block' }}>
              Marksheet
            </span>
          </div>

          {/* BOXES ROW */}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 20px', marginBottom: '15px' }}>
            {/* QR Code */}
            <div style={{ width: '100px', height: '100px', border: '1px solid #111', display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
              <span style={{ position: 'absolute', top: '5px', left: '5px', fontSize: '10px', color: '#888' }}>QR Code</span>
              {verifyUrl && <QRCodeSVG value={verifyUrl} size={85} level="H" includeMargin={false} style={{ zIndex: 2 }} />}
            </div>
            
            {/* Photo Box */}
            <div style={{ width: '100px', height: '130px', border: '1px solid #111', display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative', overflow: 'hidden', backgroundColor: '#fff' }}>
              {!sheet.studentPhotoId && <span style={{ fontSize: '11px', color: '#888' }}>Student Foto</span>}
              {sheet.studentPhotoId && <img src={`/api/images/${sheet.studentPhotoId}`} alt="Student" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
            </div>
          </div>

          {/* TEXT FIELDS SECTION */}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 10px', marginTop: '-15px' }}>
            {/* Left side dotted fields */}
            <div style={{ flex: 1, paddingRight: '20px' }}>
              {[
                { label: 'Student Name', value: studentName },
                { label: 'Course Name', value: courseName },
                { label: 'Registration No', value: sheet.registrationNo || sheet.rollNumber },
                { label: 'Serial/Verify No', value: sheet.serialNo },
                { label: 'Course Durasion', value: sheet.duration },
                { label: 'Course During', value: `${formatMonthYear(sheet.startDate)} TO ${formatMonthYear(sheet.endDate)}` },
                { label: 'Date Of issue', value: formatDate(sheet.issueDate) },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'baseline', marginBottom: '8px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#1a237e', width: '150px', flexShrink: 0 }}>
                    {item.label} :
                  </span>
                  <div style={{ 
                    flex: 1, 
                    borderBottom: '2px dotted #1a237e', 
                    fontSize: '12px', 
                    fontWeight: 'bold', 
                    color: '#111',
                    paddingBottom: '2px',
                    paddingLeft: '10px',
                    textTransform: 'uppercase'
                  }}>
                    {item.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Right side syllabus text */}
            <div style={{ width: '220px', alignSelf: 'flex-end', paddingBottom: '10px' }}>
              <div style={{ fontSize: '10px', fontWeight: 'bold', color: '#1a237e', lineHeight: '1.3' }}>
                syllabus Contents according to :<br/>
                General Administration Department<br/>
                Government of Gujarat<br/>
                CRR/10/2007/120320/G5,dtd .13/08/2008<br/>
                Sachivalay Gandhinagar.
              </div>
            </div>
          </div>

          {/* MARKS TABLE */}
          <div style={{ marginTop: '15px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', border: '2px solid #1a237e', backgroundColor: '#fff' }}>
              <thead>
                <tr>
                  <th colSpan={6} style={{ color: '#d32f2f', padding: '6px', fontSize: '12px', borderBottom: '2px solid #1a237e', textAlign: 'center' }}>
                    STATEMENT SHOWING THE MARKS EACH SUBJECT OBTAINED THE MECT EXAMINATION
                  </th>
                </tr>
                <tr style={{ color: '#d32f2f', fontSize: '11px' }}>
                  <th rowSpan={2} style={{ borderRight: '2px solid #1a237e', borderBottom: '2px solid #1a237e', width: '35%', padding: '6px' }}>
                    Name Of the<br/>Subject
                  </th>
                  <th rowSpan={2} style={{ borderRight: '2px solid #1a237e', borderBottom: '2px solid #1a237e', width: '12%', padding: '6px' }}>
                    Max.<br/>Marks
                  </th>
                  <th rowSpan={2} style={{ borderRight: '2px solid #1a237e', borderBottom: '2px solid #1a237e', width: '12%', padding: '6px' }}>
                    Min.<br/>Marks
                  </th>
                  <th colSpan={3} style={{ borderBottom: '2px solid #1a237e', padding: '4px' }}>
                    MARKS OBTAIEND
                  </th>
                </tr>
                <tr style={{ color: '#d32f2f', fontSize: '11px' }}>
                  <th style={{ borderRight: '1px solid #1a237e', borderBottom: '2px solid #1a237e', width: '13%', padding: '4px' }}>Theory</th>
                  <th style={{ borderRight: '1px solid #1a237e', borderBottom: '2px solid #1a237e', width: '13%', padding: '4px' }}>Practical</th>
                  <th style={{ borderBottom: '2px solid #1a237e', width: '15%', padding: '4px' }}>Total</th>
                </tr>
              </thead>
              <tbody style={{ fontSize: '12px', fontWeight: 'bold' }}>
                {/* Theory Row */}
                <tr>
                  <td style={{ color: '#d32f2f', padding: '6px 15px', borderRight: '2px solid #1a237e', borderBottom: '1px solid #1a237e' }}>Theory</td>
                  <td style={{ textAlign: 'center', borderRight: '2px solid #1a237e', borderBottom: '1px solid #1a237e' }}>50</td>
                  <td style={{ textAlign: 'center', borderRight: '2px solid #1a237e', borderBottom: '1px solid #1a237e' }}>20</td>
                  <td style={{ textAlign: 'center', borderRight: '1px solid #1a237e', borderBottom: '1px solid #1a237e' }}>{theorySub.obtainedMarks.toString().padStart(2, '0')}</td>
                  <td style={{ textAlign: 'center', borderRight: '1px solid #1a237e', borderBottom: '1px solid #1a237e' }}>00</td>
                  <td style={{ textAlign: 'center', borderBottom: '1px solid #1a237e' }}>{theorySub.obtainedMarks.toString().padStart(2, '0')}</td>
                </tr>
                {/* Practical Row */}
                <tr>
                  <td style={{ color: '#d32f2f', padding: '6px 15px', borderRight: '2px solid #1a237e', borderBottom: '2px solid #1a237e' }}>Practical</td>
                  <td style={{ textAlign: 'center', borderRight: '2px solid #1a237e', borderBottom: '2px solid #1a237e' }}>50</td>
                  <td style={{ textAlign: 'center', borderRight: '2px solid #1a237e', borderBottom: '2px solid #1a237e' }}>20</td>
                  <td style={{ textAlign: 'center', borderRight: '1px solid #1a237e', borderBottom: '2px solid #1a237e' }}>00</td>
                  <td style={{ textAlign: 'center', borderRight: '1px solid #1a237e', borderBottom: '2px solid #1a237e' }}>{practicalSub.obtainedMarks.toString().padStart(2, '0')}</td>
                  <td style={{ textAlign: 'center', borderBottom: '2px solid #1a237e' }}>{practicalSub.obtainedMarks.toString().padStart(2, '0')}</td>
                </tr>
                {/* Subject Covered Row */}
                <tr>
                  <td style={{ padding: '8px 15px', borderRight: '2px solid #1a237e', borderBottom: '2px solid #1a237e', fontSize: '11px' }}>
                    <div style={{ marginBottom: '6px' }}>Subject Covered :</div>
                    <div style={{ paddingLeft: '8px' }}>
                      {subjectsCovered.map((sub: string, i: number) => (
                        <div key={i} style={{ marginBottom: '2px' }}>● {sub.trim()}</div>
                      ))}
                    </div>
                  </td>
                  <td style={{ borderRight: '2px solid #1a237e', borderBottom: '2px solid #1a237e' }}></td>
                  <td style={{ borderRight: '2px solid #1a237e', borderBottom: '2px solid #1a237e' }}></td>
                  <td style={{ borderRight: '1px solid #1a237e', borderBottom: '2px solid #1a237e' }}></td>
                  <td style={{ borderRight: '1px solid #1a237e', borderBottom: '2px solid #1a237e' }}></td>
                  <td style={{ borderBottom: '2px solid #1a237e' }}></td>
                </tr>
                {/* Total Row */}
                <tr style={{ fontSize: '14px' }}>
                  <td style={{ borderRight: '2px solid #1a237e' }}></td>
                  <td style={{ textAlign: 'center', borderRight: '2px solid #1a237e', padding: '8px' }}>100</td>
                  <td style={{ textAlign: 'center', borderRight: '2px solid #1a237e', padding: '8px' }}>40</td>
                  <td style={{ textAlign: 'center', borderRight: '1px solid #1a237e', padding: '8px' }}>{theorySub.obtainedMarks.toString().padStart(2, '0')}</td>
                  <td style={{ textAlign: 'center', borderRight: '1px solid #1a237e', padding: '8px' }}>{practicalSub.obtainedMarks.toString().padStart(2, '0')}</td>
                  <td style={{ textAlign: 'center', padding: '8px' }}>{sheet.obtainedMarks.toString().padStart(2, '0')}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* RESULT BOTTOM SECTION */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            border: '2px solid #1a237e', 
            marginTop: '10px', 
            padding: '8px 20px',
            fontSize: '15px',
            fontWeight: 'bold',
            color: '#d32f2f'
          }}>
            <div>Result : <span style={{ marginLeft: '10px' }}>{sheet.grade === 'F' ? 'FAIL' : 'PASS'}</span></div>
            <div>Grade : <span style={{ marginLeft: '10px' }}>{sheet.grade}</span></div>
            <div>Percentage : <span style={{ marginLeft: '10px' }}>{percentage}%</span></div>
          </div>

          {/* FOOTER */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', marginTop: '15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', padding: '0 40px' }}>
              
              {/* Left Logo / Study Center */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ fontWeight: 'bold', fontSize: '11px', color: '#111' }}>(Study Center)</div>
                <div style={{ fontWeight: 'bold', fontSize: '11px', color: '#111', marginTop: '4px' }}>(Name : ................)</div>
              </div>

              {/* Center Legend */}
              <div style={{ textAlign: 'center', color: '#111', fontWeight: 'bold', fontSize: '10px' }}>
                <div>-: Legend of Grades:-</div>
                <div style={{ marginTop: '2px' }}>S.85% and over A:75%-84% B:65%-74% C:55%-64% D:50%-54%</div>
              </div>

              {/* Right Signature */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {/* Spacer for signature */}
                <div style={{ height: '40px' }}></div>
                <div style={{ fontWeight: 'bold', fontSize: '11px', color: '#111' }}>Authorised Signatory</div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
