'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Loader2, Printer, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { QRCodeSVG } from 'qrcode.react';

export default function CertificatePrintPage({ params }: { params: Promise<{ id: string }> }) {
  const [cert, setCert] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [certUrl, setCertUrl] = useState('');
  const certRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchCert = async () => {
      try {
        const resolvedParams = await params;
        if (typeof window !== 'undefined') {
          setCertUrl(`${window.location.origin}/certificates/${resolvedParams.id}/print`);
        }
        const res = await fetch(`/api/certificates/${resolvedParams.id}`);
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
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const formatMonthYear = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const handleDownloadPDF = async () => {
    if (!certRef.current) return;
    setDownloading(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const jsPDF = (await import('jspdf')).jsPDF;

      // Temporarily scroll to top to prevent html2canvas cutoff bugs
      const originalScrollY = window.scrollY;
      window.scrollTo(0, 0);

      // Crucial: Wait for the browser to visually update the scroll before capturing
      await new Promise(resolve => setTimeout(resolve, 300));

      const w = isCCC ? 794 : 1123;
      const h = isCCC ? 1123 : 794;

      const canvas = await html2canvas(certRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
        scrollY: 0,
        scrollX: 0,
        width: w,
        height: h
      });

      window.scrollTo(0, originalScrollY);

      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      const orientation = isCCC ? 'portrait' : 'landscape';
      const pdf = new jsPDF({ orientation, unit: 'mm', format: 'a4' });
      pdf.addImage(imgData, 'JPEG', 0, 0, pdf.internal.pageSize.getWidth(), pdf.internal.pageSize.getHeight());
      const studentName = (cert.studentName || cert.user?.name || 'certificate').replace(/\s+/g, '_');
      pdf.save(`${studentName}_certificate.pdf`);
    } catch (e) {
      console.error('PDF generation failed:', e);
      alert('PDF generation failed. Please try using the Print button instead (Ctrl+P → Save as PDF).');
    }
    setDownloading(false);
  };

  const courseName = (cert.course?.name || '').toUpperCase();
  const isCCC = courseName.includes('CCC') || courseName.includes('COMPUTER CONCEPT');
  const bgImage = isCCC ? '/cccspecialcirtificate.jpg' : '/generalcirtificate.jpg';
  const studentName = cert.studentName || cert.user?.name || '';

  // Common styles
  const textCenter: React.CSSProperties = { textAlign: 'center' };
  const bold: React.CSSProperties = { fontWeight: 'bold' };
  const italic: React.CSSProperties = { fontStyle: 'italic' };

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
      </div>

      {isCCC ? (
        <div
          ref={certRef}
          className="bg-white relative shadow-2xl print:shadow-none overflow-hidden"
          style={{
            width: '794px',
            height: '1123px',
            fontFamily: '"Times New Roman", Times, serif',
            backgroundImage: `url(${bgImage})`,
            backgroundSize: '100% 100%',
            backgroundRepeat: 'no-repeat',
            position: 'relative',
            margin: '0 auto'
          }}
        >
          {/* ---- Header Text Block ---- */}
          <div style={{ position: 'absolute', top: '28px', left: '158px', right: '158px', ...textCenter }}>
            <div style={{ fontSize: '16px', ...bold, color: '#1a237e', letterSpacing: '1px' }}>
              COURSE ON COMPUTER CONCEPTS
            </div>
            <div style={{ fontSize: '14px', ...bold, color: '#1a237e', marginTop: '4px' }}>
              MAHAKALI COMPUTER ACADEMY (M.C.A)
            </div>
            <div style={{ fontSize: '11px', ...bold, color: '#333', marginTop: '4px' }}>
              A Unit of MAHAKALI EDUCATION AND CHARITABLE TRUST
            </div>
            <div style={{ fontSize: '10px', color: '#333', ...italic, marginTop: '2px' }}>
              (M.C.A is Providing the Computer Education of the People of Gujarat<br />
              who are Deprived Of Computer Education)
            </div>
            <div style={{ fontSize: '8px', color: '#333', marginTop: '6px', lineHeight: '1.4' }}>
              MCA is initiated by the M.E.C.T. Org. has been Registered by the Government Of Gujarat<br />
              under the B.P.T Act 29.1950 &amp; So Act .21 1860 Vide Reg .No F/7177/B.K.Guj/7077)<br />
              H.Office: 3rd Floor, Deepmit Complex (Opposite SwamiNarayan Temple Chandralok Road Deesa, 385535 (B.K) Gujarat.<br />
              For Verification Contact us :8160536944, E-Mail:mahakalicomputer123@gmail.com
            </div>
          </div>

          {/* ---- CCC Logo (Top Left Circle) ---- */}
          <div style={{ position: 'absolute', top: '61px', left: '6px', width: '155px', height: '155px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <img src="/ccc-logo.png" alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: '50%' }} />
          </div>

          {/* ---- Serial No ---- */}
          <div style={{ position: 'absolute', top: '214px', left: '55px', fontSize: '13px', ...bold, color: '#111' }}>
            Serial No. {cert.serialNo}
          </div>

          {/* ---- CERTIFICATE OF COMPLETION ---- */}
          <div style={{ position: 'absolute', top: '262px', left: '79px', right: '79px', ...textCenter }}>
            <div style={{ fontSize: '38px', ...bold, color: '#1a237e', letterSpacing: '4px', fontFamily: '"Times New Roman", serif', lineHeight: 1 }}>
              CERTIFICATE
            </div>
          </div>
          <div style={{ position: 'absolute', top: '314px', left: '79px', right: '79px', ...textCenter }}>
            <div style={{ fontSize: '16px', ...bold, color: '#333', letterSpacing: '1px', lineHeight: 1 }}>
              OF COMPLETION
            </div>
          </div>

          {/* ---- Blue Course Banner ---- */}
          <div style={{ position: 'absolute', top: '342px', left: '79px', right: '79px', ...textCenter }}>
            <div style={{ fontSize: '15px', ...bold, color: '#fff', backgroundColor: '#1a237e', display: 'inline-block', padding: '5px 40px', letterSpacing: '1px' }}>
              {courseName || 'COURSE ON COMPUTER CONCEPTS'}
            </div>
          </div>

          {/* ---- Body Text Block ---- */}
          <div style={{ position: 'absolute', top: '387px', left: '79px', right: '79px', ...textCenter }}>
            <div style={{ fontSize: '15px', color: '#333' }}>
              This Is Pleased to certify that
            </div>
          </div>

          {/* Student Name - Inside the polygon banner */}
          <div style={{ position: 'absolute', top: '418px', left: '79px', right: '79px', ...textCenter }}>
            <div style={{ fontSize: '32px', ...bold, ...italic, color: '#1a237e' }}>
              {studentName}
            </div>
          </div>

          {/* Registration No - Below the polygon banner */}
          <div style={{ position: 'absolute', top: '478px', left: '79px', right: '79px', ...textCenter }}>
            <div style={{ fontSize: '12px', color: '#333' }}>
              has been awarded with Registration No. <strong>{cert.registrationNo}</strong>
            </div>
          </div>

          {/* Paragraph Text */}
          <div style={{ position: 'absolute', top: '511px', left: '119px', right: '119px', ...textCenter }}>
            <div style={{ padding: '0 10px', fontSize: '10px', color: '#333', lineHeight: '1.4' }}>
              the Certificate of Mahakali Computer Academy<br />
              Literacy Programme {cert.course?.name || 'Course on Computer Concepts'} {cert.course?.shortName ? `(${cert.course.shortName})` : ''} For Having<br />
              duly completed the prescribed requirements by the Government of<br />
              Gujarat vide its resolution
            </div>
          </div>

          {/* ---- Course Dates / Duration / Grade ---- */}
          {/* Above the first horizontal line */}
          <div style={{ position: 'absolute', top: '575px', left: '79px', right: '79px', ...textCenter }}>
            <div style={{ fontSize: '16px', ...bold, ...italic, color: '#1a237e' }}>
              Course During {formatMonthYear(cert.startDate)} to {formatMonthYear(cert.endDate)}
            </div>
          </div>

          {/* Between the two horizontal lines */}
          <div style={{ position: 'absolute', top: '623px', left: '79px', right: '79px', ...textCenter }}>
            <div style={{ fontSize: '18px', ...bold, ...italic, color: '#1a237e' }}>
              Duration {cert.duration}
            </div>
          </div>

          {/* Below the second horizontal line */}
          <div style={{ position: 'absolute', top: '685px', left: '79px', right: '79px', ...textCenter }}>
            <div style={{ fontSize: '16px', ...bold, ...italic, color: '#1a237e' }}>
              and obtained the Grade &quot;{cert.grade}&quot;
            </div>
          </div>

          {/* ---- Conducted By ---- */}
          <div style={{ position: 'absolute', top: '718px', left: '79px', right: '79px', ...textCenter }}>
            <div style={{ fontSize: '13px', color: '#333' }}>
              -: Conducted by:-
            </div>
            <div style={{ fontSize: '16px', ...bold, color: '#1a237e', marginTop: '4px' }}>
              MAHAKALI COMPUTER ACADEMY (M.C.A)
            </div>
          </div>

          {/* ---- Statement of Marks (if available) ---- */}
          {cert.marksheet && (
            <div style={{ position: 'absolute', top: '774px', right: '79px', left: '317px', border: '1.5px solid #111', background: 'rgba(255,255,255,0.95)' }}>
              <table style={{ width: '100%', fontSize: '10px', borderCollapse: 'collapse', textAlign: 'center' }}>
                <thead>
                  <tr>
                    <th colSpan={3} style={{ borderBottom: '1.5px solid #111', padding: '4px', backgroundColor: '#f0f0f0', fontSize: '11px', ...bold }}>Statement of Marks</th>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #111', backgroundColor: '#fafafa' }}>
                    <td style={{ padding: '3px', borderRight: '1px solid #111', textAlign: 'left', ...bold }}>Description</td>
                    <td style={{ padding: '3px', borderRight: '1px solid #111', ...bold }}>Total Marks</td>
                    <td style={{ padding: '3px', ...bold }}>Obtained</td>
                  </tr>
                </thead>
                <tbody>
                  {(cert.marksheet.subjects || []).map((sub: any, idx: number) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #111' }}>
                      <td style={{ padding: '3px', borderRight: '1px solid #111', textAlign: 'left' }}>{sub.description}</td>
                      <td style={{ padding: '3px', borderRight: '1px solid #111' }}>{sub.totalMarks}</td>
                      <td style={{ padding: '3px' }}>{sub.obtainedMarks}</td>
                    </tr>
                  ))}
                  <tr style={{ backgroundColor: '#f0f0f0', ...bold }}>
                    <td style={{ padding: '3px', borderRight: '1px solid #111', textAlign: 'left' }}>Total</td>
                    <td style={{ padding: '3px', borderRight: '1px solid #111' }}>{cert.marksheet.totalMarks}</td>
                    <td style={{ padding: '3px' }}>{cert.marksheet.obtainedMarks}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {/* ---- Bottom Left: Date of Issue & QR Code ---- */}
          <div style={{ position: 'absolute', top: '875px', left: '63px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: '12px', ...bold, color: '#333', marginBottom: '8px' }}>
              Date Of Issue {formatDate(cert.issueDate)}
            </div>
            <div style={{ background: 'white', padding: '3px', borderRadius: '4px', border: '1px solid #ddd', width: 'fit-content' }}>
              {certUrl && (
                <QRCodeSVG value={certUrl} size={65} level="H" includeMargin={false} />
              )}
              <div style={{ fontSize: '8px', ...textCenter, marginTop: '2px', ...bold }}>Scan to Verify</div>
            </div>
          </div>
        </div>

      ) : (

        /* ========== GENERAL CERTIFICATE — LANDSCAPE ========== */
        <div
          ref={certRef}
          className="bg-white relative shadow-2xl print:shadow-none overflow-hidden"
          style={{
            width: '1123px',
            height: '794px',
            fontFamily: '"Times New Roman", Times, serif',
            backgroundImage: `url(${bgImage})`,
            backgroundSize: '100% 100%',
            backgroundRepeat: 'no-repeat',
            position: 'relative',
            color: '#000',
            margin: '0 auto'
          }}
        >
          {/* ---- Header Text Block ---- */}
          <div style={{ position: 'absolute', top: '5%', left: '8%', right: '22%', ...textCenter }}>
            <div style={{ fontSize: '18px', ...bold, color: '#1a237e' }}>
              MAHAKALI COMPUTER ACADEMY (M.C.A)
            </div>
            <div style={{ fontSize: '12px', ...bold, color: '#333', marginTop: '2px' }}>
              A Unit of MAHAKALI EDUCATION AND CHARITABLE TRUST
            </div>
            <div style={{ fontSize: '10px', color: '#333', ...italic, marginTop: '2px' }}>
              (M.C.A is Providing the Computer Education of the People of Gujarat who are Deprived Of Computer Education)
            </div>
            <div style={{ fontSize: '9px', color: '#333', marginTop: '4px', lineHeight: '1.5' }}>
              MCA is initiated by the M.E.C.T. Org. has been Registered by the Government Of Gujarat
              under the B.P.T Act 29.1950 &amp; So Act .21 1860 Vide Reg .No F/7177/B.K.Guj/7077)<br />
              H.Office: 3rd Floor, Deepmit Complex (Opposite SwamiNarayan Temple Chandralok Road Deesa, 385535 (B.K) Gujarat.<br />
              For Verification Contact us :8160536944, E-Mail:mahakalicomputer123@gmail.com
            </div>
          </div>

          {/* ---- Serial No ---- */}
          <div style={{ position: 'absolute', top: '22%', left: '8%', fontSize: '14px', ...bold, color: '#111' }}>
            Serial No. {cert.serialNo}
          </div>

          {/* ---- CERTIFICATE OF COMPLETION ---- */}
          <div style={{ position: 'absolute', top: '20%', left: '8%', right: '22%', ...textCenter }}>
            <div style={{ fontSize: '46px', ...bold, color: '#1a237e', letterSpacing: '5px' }}>
              CERTIFICATE
            </div>
            <div style={{ fontSize: '18px', ...bold, color: '#333', marginTop: '4px' }}>
              OF COMPLETION
            </div>
            <div style={{ fontSize: '16px', ...bold, color: '#fff', backgroundColor: '#1a237e', display: 'inline-block', padding: '6px 30px', marginTop: '10px', letterSpacing: '2px' }}>
              {courseName || 'DIPLOMA IN COMPUTER APPLICATION'}
            </div>
          </div>

          {/* ---- Center Flow Content (Body + Duration) ---- */}
          <div style={{ position: 'absolute', top: '40%', left: '8%', right: '22%', ...textCenter, lineHeight: '1.6' }}>
            {/* Body Text */}
            <div>
              <div style={{ fontSize: '16px', color: '#333' }}>
                This Is Pleased to certify that
              </div>
              <div style={{ fontSize: '36px', ...bold, ...italic, color: '#1a237e', marginTop: '8px', marginBottom: '8px' }}>
                {studentName}
              </div>
              <div style={{ fontSize: '16px', color: '#333' }}>
                has been awarded with Registration No. <strong>{cert.registrationNo}</strong>
              </div>
              <div style={{ fontSize: '14px', color: '#333', marginTop: '4px', lineHeight: '1.6' }}>
                the Certificate of Mahakali Computer Academy<br />
                for having duly completed the prescribed course requirements
              </div>
            </div>

            {/* Duration / Grade */}
            <div style={{ marginTop: '24px' }}>
              <div style={{ fontSize: '18px', ...bold, ...italic, color: '#1a237e' }}>
                Course During {formatMonthYear(cert.startDate)} to {formatMonthYear(cert.endDate)}
              </div>
              <div style={{ fontSize: '18px', ...bold, ...italic, color: '#1a237e', marginTop: '4px' }}>
                Duration {cert.duration}
              </div>
              <div style={{ fontSize: '18px', ...bold, ...italic, color: '#1a237e', marginTop: '4px' }}>
                and obtained the Grade &quot;{cert.grade}&quot;
              </div>
              <div style={{ fontSize: '14px', color: '#333', marginTop: '10px' }}>
                -: Conducted by:-
              </div>
              <div style={{ fontSize: '20px', ...bold, color: '#1a237e', marginTop: '-10px' }}>
                MAHAKALI COMPUTER ACADEMY (M.C.A)
              </div>
            </div>
          </div>

          {/* ---- Bottom Left: QR Code & Issue Date ---- */}
          <div style={{ position: 'absolute', bottom: '8%', left: '8%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ background: 'white', padding: '4px', borderRadius: '4px', border: '1px solid #ddd', marginBottom: '8px' }}>
              {certUrl && (
                <QRCodeSVG value={certUrl} size={70} level="H" includeMargin={false} />
              )}
              <div style={{ fontSize: '9px', ...textCenter, marginTop: '2px', ...bold }}>Scan to Verify</div>
            </div>
            <div style={{ fontSize: '12px', ...bold, color: '#333' }}>
              Date Of Issue {formatDate(cert.issueDate)}
            </div>
          </div>

          {/* ---- Bottom Center text ---- */}
          <div style={{ position: 'absolute', bottom: '8%', left: '30%', right: '28%', ...textCenter }}>
            <div style={{ fontSize: '11px', ...bold, color: '#333' }}>
              * AN ISO 9001:2015 CERTIFIED INSTITUTE *
            </div>
            <div style={{ fontSize: '10px', color: '#333', marginTop: '4px' }}>
              (Study Center) Mahakali Computer Academy
            </div>
            <div style={{ fontSize: '10px', ...bold, color: '#333', marginTop: '6px' }}>
              -: Legend of Grades:-
            </div>
            <div style={{ fontSize: '9px', color: '#333', marginTop: '2px' }}>
              S.85% and over A:75%-84% B:65%-74% C:55%-64% D:50%-54%
            </div>
          </div>

          {/* ---- Bottom Right: Authorised Signatory ---- */}
          <div style={{ position: 'absolute', bottom: '9%', right: '17%', ...textCenter, width: '150px' }}>
            <div style={{ borderTop: '1px solid #111', paddingTop: '4px', fontSize: '14px', ...bold, color: '#333' }}>
              Authorised Signatory
            </div>
          </div>

          {/* ---- Statement of Marks (if available) ---- */}
          {cert.marksheet && (
            <div style={{ position: 'absolute', bottom: '20%', right: '20%', width: '30%', border: '1.5px solid #111', background: 'rgba(255,255,255,0.95)' }}>
              <table style={{ width: '100%', fontSize: '9px', borderCollapse: 'collapse', textAlign: 'center' }}>
                <thead>
                  <tr>
                    <th colSpan={3} style={{ borderBottom: '1.5px solid #111', padding: '2px', backgroundColor: '#f0f0f0', fontSize: '10px' }}>Statement of Marks</th>
                  </tr>
                  <tr style={{ borderBottom: '1px solid #111', backgroundColor: '#fafafa', ...bold }}>
                    <td style={{ padding: '2px', borderRight: '1px solid #111', textAlign: 'left' }}>Description</td>
                    <td style={{ padding: '2px', borderRight: '1px solid #111' }}>Total Marks</td>
                    <td style={{ padding: '2px' }}>Obtained</td>
                  </tr>
                </thead>
                <tbody>
                  {(cert.marksheet.subjects || []).map((sub: any, idx: number) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #111' }}>
                      <td style={{ padding: '2px', borderRight: '1px solid #111', textAlign: 'left' }}>{sub.description}</td>
                      <td style={{ padding: '2px', borderRight: '1px solid #111' }}>{sub.totalMarks}</td>
                      <td style={{ padding: '2px' }}>{sub.obtainedMarks}</td>
                    </tr>
                  ))}
                  <tr style={{ backgroundColor: '#f0f0f0', ...bold }}>
                    <td style={{ padding: '2px', borderRight: '1px solid #111', textAlign: 'left' }}>Total</td>
                    <td style={{ padding: '2px', borderRight: '1px solid #111' }}>{cert.marksheet.totalMarks}</td>
                    <td style={{ padding: '2px' }}>{cert.marksheet.obtainedMarks}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
