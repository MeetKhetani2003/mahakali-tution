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
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const formatMonthYear = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  };

  const handleDownloadPDF = async () => {
    if (!certRef.current) return;
    setDownloading(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const jsPDF = (await import('jspdf')).jsPDF;

      const originalScrollY = window.scrollY;
      window.scrollTo(0, 0);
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
  const studentName = cert.studentName || cert.user?.name || '';

  // Theme Colors
  const darkBlue = '#091568';
  const gold = '#c49a37';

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
      </div>

      {isCCC ? (
        /* ================== CCC CERTIFICATE (PORTRAIT) ================== */
        <div
          ref={certRef}
          className="bg-white relative shadow-2xl print:shadow-none overflow-hidden"
          style={{
            width: '794px',
            height: '1123px',
            fontFamily: '"Times New Roman", Times, serif',
            margin: '0 auto',
            padding: '18px', // space for borders
            backgroundColor: '#fff',
            boxSizing: 'border-box'
          }}
        >
          {/* Text Watermark Background */}
          <div style={{
            position: 'absolute', top: '18px', left: '18px', right: '18px', bottom: '18px',
            zIndex: 0, pointerEvents: 'none', overflow: 'hidden',
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='340' height='25'%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-size='14' font-weight='bold' fill='rgba(0,0,0,0.05)' font-family='Arial'%3EMAHAKALI Education and Charitable Trust%3C/text%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat',
          }} />

          {/* Faint Watermark Logo */}
          <div style={{
            position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
            opacity: 0.05, width: '600px', height: '600px', zIndex: 0,
            backgroundImage: 'url(/logo.png)', backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center'
          }} />

          {/* Borders */}
          <div style={{
            width: '100%', height: '100%', border: `14px solid ${darkBlue}`, position: 'relative', zIndex: 1, padding: '4px', boxSizing: 'border-box'
          }}>
            <div style={{
              width: '100%', height: '100%', border: `3px solid ${gold}`, position: 'relative', padding: '20px', boxSizing: 'border-box',
              display: 'flex', flexDirection: 'column'
            }}>
              
              {/* Header Section */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ width: '130px', height: '130px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <img src="/logo.png" alt="Logo" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                </div>
                
                <div style={{ flex: 1, textAlign: 'center', color: darkBlue, lineHeight: '1.2' }}>
                  <div style={{ fontSize: '24px', fontWeight: 'bold' }}>Course on Computer Concepts</div>
                  <div style={{ fontSize: '15px', fontWeight: 'bold', marginTop: '6px' }}>A Unit Of MAHAKALI EDUCATION AND CHARITABLE TRUST</div>
                  <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#111', marginTop: '2px' }}>(MCA is Providing the Computer Education of the People of Gujarat</div>
                  <div style={{ fontSize: '15px', fontWeight: 'bold' }}>Who are Deprived Of Computer Education) .</div>
                  <div style={{ fontSize: '12px', color: '#111', marginTop: '4px' }}>MCA is intiated by the M.E.C.T. Org . has been Registered by the Government Of Gujarat</div>
                  <div style={{ fontSize: '12px', color: '#111', fontWeight: 'bold', fontStyle: 'italic' }}>under the B.P.T.Act 29.1950 &amp; So .Act .21 1860 Vide Reg .No F/7177/B.K.Guj/7077)</div>
                  <div style={{ fontSize: '11px', color: '#111', marginTop: '4px' }}>H.Office : 3rd Floor , Deepmit Complex ,Opposite SwamiNarayan Temple Chandralok Road Deesa . 385535 (B.K) Gujarat.</div>
                  <div style={{ fontSize: '11px', color: '#111' }}>For Verification Contact us :8160536944,E-Mail:mahakalicomputer123@gmail.com</div>
                </div>

                <div style={{ width: '110px', height: '110px', display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '10px' }}>
                  <img src="/isologo.png" alt="ISO Logo" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                </div>
              </div>

              {/* Syllabus Subheader */}
              <div style={{ textAlign: 'center', color: darkBlue, fontSize: '14px', fontWeight: 'bold', marginTop: '10px' }}>
                syllabus Contents according to General Administration Department<br/>
                Government of Gujarat CRR/10/2007/120320/G5,dtd .13/08/2008 Sachivalay Gandhinagar.
              </div>

              {/* Decorative Divider */}
              <div style={{ textAlign: 'center', margin: '10px 0' }}>
                <span style={{ display: 'inline-block', width: '200px', height: '2px', backgroundColor: darkBlue, verticalAlign: 'middle' }}></span>
                <span style={{ fontSize: '18px', color: darkBlue, margin: '0 10px', verticalAlign: 'middle' }}>❖</span>
                <span style={{ display: 'inline-block', width: '200px', height: '2px', backgroundColor: darkBlue, verticalAlign: 'middle' }}></span>
              </div>

              {/* QR and Photo Row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 25px', marginTop: '10px' }}>
                <div style={{ width: '110px', height: '110px', border: '1.5px solid #111', position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <span style={{ position: 'absolute', top: '7px', left: '-6px', transform: 'rotate(-45deg)', fontSize: '10px', fontWeight: 'bold', zIndex: 10, color: '#111' }}>QR Code</span>
                  {certUrl && <QRCodeSVG value={certUrl} size={75} level="H" includeMargin={false} style={{ zIndex: 2 }} />}
                </div>

                <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#111' }}>
                  Serial/Verify No: {cert.serialNo}
                </div>

                <div style={{ width: '100px', height: '125px', border: '1.5px solid #111', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff', position: 'relative', overflow: 'hidden' }}>
                  {!(cert.studentPhotoId || cert.marksheet?.studentPhotoId) && <span style={{ fontSize: '11px', color: '#888' }}>Student Photo</span>}
                  {(cert.studentPhotoId || cert.marksheet?.studentPhotoId) && <img src={`/api/images/${cert.studentPhotoId || cert.marksheet?.studentPhotoId}`} alt="Student" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                </div>
              </div>

              {/* CERTIFICATE Title */}
              <div style={{ textAlign: 'center', marginTop: '5px' }}>
                <div style={{ fontSize: '50px', fontWeight: 'bold', color: darkBlue, letterSpacing: '4px', lineHeight: '1.1' }}>CERTIFICATE</div>
                <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#111', letterSpacing: '1px' }}>OF COMPLETION</div>
              </div>

              {/* Blue Banner */}
              <div style={{ textAlign: 'center', marginTop: '10px' }}>
                <div style={{ display: 'inline-block', backgroundColor: darkBlue, color: 'white', fontSize: '16px', fontWeight: 'bold', padding: '6px 30px', letterSpacing: '1px' }}>
                  COURSE ON COMPUTER CONCEPTS
                </div>
              </div>

              {/* Body Text */}
              <div style={{ textAlign: 'center', marginTop: '10px', color: darkBlue, fontSize: '18px', fontWeight: 'bold' }}>
                This Is Pleased to certify that
              </div>

              <div style={{ textAlign: 'center', marginTop: '5px' }}>
                <div style={{ fontSize: '32px', fontWeight: 'bold', fontStyle: 'italic', color: '#111' }}>{studentName}</div>
                <div style={{ width: '70%', margin: '0 auto', borderBottom: `2px solid ${darkBlue}`, position: 'relative' }}>
                  <div style={{ position: 'absolute', right: '-5px', top: '-4px', borderTop: `4px solid transparent`, borderBottom: `4px solid transparent`, borderLeft: `6px solid ${darkBlue}` }}></div>
                  <div style={{ position: 'absolute', left: '-5px', top: '-4px', borderTop: `4px solid transparent`, borderBottom: `4px solid transparent`, borderRight: `6px solid ${darkBlue}` }}></div>
                </div>
              </div>

              <div style={{ textAlign: 'center', marginTop: '10px', color: darkBlue, fontSize: '18px', fontWeight: 'bold' }}>
                has been awarded with Registration No. <span style={{ color: '#111' }}>{cert.registrationNo}</span>
              </div>

              <div style={{ textAlign: 'center', marginTop: '5px', color: darkBlue, fontSize: '18px', fontWeight: 'bold', lineHeight: '1.3' }}>
                the Certificate of Mahakali Computer Academy<br/>
                Literacy Programme Course on Computer Concepts (CCC) For Having<br/>
                duly completed the prescribed requirements by the Government of<br/>
                Gujarat vide its resolution
              </div>

              <div style={{ textAlign: 'center', marginTop: '10px', color: darkBlue, fontSize: '22px', fontWeight: 'bold', fontStyle: 'italic' }}>
                Course During {formatMonthYear(cert.startDate)} to {formatMonthYear(cert.endDate)}
              </div>

              <div style={{ textAlign: 'center', marginTop: '5px', color: darkBlue, fontSize: '22px', fontWeight: 'bold', fontStyle: 'italic' }}>
                Duration {cert.duration}
              </div>

              <div style={{ textAlign: 'center', marginTop: '5px', color: darkBlue, fontSize: '20px', fontWeight: 'bold', fontStyle: 'italic' }}>
                and obtained the Grade &quot;{cert.grade}&quot;
              </div>

              {/* Bottom Section */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', marginTop: '5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                  {/* Left Side: Date */}
                  <div style={{ width: '220px', textAlign: 'center' }}>
                    <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#111' }}>Date Of Issue {formatDate(cert.issueDate)}</div>
                    <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#111', marginTop: '5px' }}>-: Conducted by:-</div>
                    <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#111' }}>MAHAKALI COMPUTER ACADEMY (M.C.A)</div>
                    <div style={{ fontSize: '9px', fontWeight: 'bold', color: darkBlue, marginTop: '3px' }}>* AN ISO 9001:2015 CERTIFIED INSTITUTE *</div>
                  </div>

                  {/* Right Side: Signatures & Legend */}
                  <div style={{ width: '300px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '5px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#111' }}>(Study Center)</div>
                        <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#111' }}>Mahakali Computer Academy</div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ height: '30px' }}></div>
                        <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#111' }}>Authorised Signatory</div>
                      </div>
                    </div>
                    <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#111', marginTop: '5px' }}>-: Legend of Grades:-</div>
                    <div style={{ fontSize: '9px', fontWeight: 'bold', color: '#111' }}>S: 85% and over A: 75%-84% B: 65%-74% C: 55%-64% D: 50%-54%</div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      ) : (
        /* ================== GENERAL CERTIFICATE (LANDSCAPE) ================== */
        <div
          ref={certRef}
          className="bg-white relative shadow-2xl print:shadow-none overflow-hidden"
          style={{
            width: '1123px',
            height: '794px',
            fontFamily: '"Times New Roman", Times, serif',
            margin: '0 auto',
            padding: '20px', // space for borders
            backgroundColor: '#fff',
            boxSizing: 'border-box'
          }}
        >
          {/* Text Watermark Background */}
          <div style={{
            position: 'absolute', top: '20px', left: '20px', right: '20px', bottom: '20px',
            zIndex: 0, pointerEvents: 'none', overflow: 'hidden',
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='340' height='25'%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-size='14' font-weight='bold' fill='rgba(0,0,0,0.05)' font-family='Arial'%3EMAHAKALI Education and Charitable Trust%3C/text%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat',
          }} />

          {/* Faint Watermark Logo */}
          <div style={{
            position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
            opacity: 0.05, width: '600px', height: '600px', zIndex: 0,
            backgroundImage: 'url(/logo.png)', backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center'
          }} />

          {/* Borders */}
          <div style={{
            width: '100%', height: '100%', border: `14px solid ${darkBlue}`, position: 'relative', zIndex: 1, padding: '4px', boxSizing: 'border-box'
          }}>
            <div style={{
              width: '100%', height: '100%', border: `3px solid ${gold}`, position: 'relative', padding: '25px', boxSizing: 'border-box',
              display: 'flex', flexDirection: 'column'
            }}>
              
              {/* Top Header Row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ width: '150px', height: '150px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <img src="/logo.png" alt="Logo" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                </div>

                <div style={{ flex: 1, textAlign: 'center', color: darkBlue, lineHeight: '1.3', padding: '0 20px' }}>
                  <div style={{ fontSize: '28px', fontWeight: 'bold' }}>MAHAKALI COMPUTER ACADEMY (M.C.A)</div>
                  <div style={{ fontSize: '18px', fontWeight: 'bold', marginTop: '6px' }}>A Unit Of MAHAKALI EDUCATION AND CHARITABLE TRUST</div>
                  <div style={{ fontSize: '16px', fontWeight: 'bold', marginTop: '4px' }}>(MCA is Providing the Computer Education of the People of Gujarat</div>
                  <div style={{ fontSize: '18px', fontWeight: 'bold' }}>Who are Deprived Of Computer Education) .</div>
                  <div style={{ fontSize: '14px', color: '#111', marginTop: '6px' }}>MCA is intiated by the M.C.A. Org . has been Registered by the Government Of Gujarat</div>
                  <div style={{ fontSize: '14px', color: '#111', fontWeight: 'bold', fontStyle: 'italic' }}>under the B.P.T.Act 29.1950 &amp; So .Act .21 1860 Vide Reg .No F/7177/B.K.Guj/7077)</div>
                </div>

                <div style={{ width: '140px', height: '140px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <img src="/isologo.png" alt="ISO Logo" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                </div>
              </div>

              {/* Main Content Area */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 40px', marginTop: '0' }}>
                
                <div style={{ fontSize: '28px', color: darkBlue, fontStyle: 'italic', fontFamily: 'cursive, "Times New Roman"' }}>
                  This is to Certify that
                </div>

                <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#111', marginTop: '5px', fontStyle: 'italic' }}>
                  {studentName}
                </div>
                {/* Gold Arrow Divider */}
                <div style={{ width: '80%', margin: '5px auto', borderBottom: `2px solid ${gold}`, position: 'relative' }}>
                  <div style={{ position: 'absolute', right: '-5px', top: '-4px', borderTop: `4px solid transparent`, borderBottom: `4px solid transparent`, borderLeft: `6px solid ${gold}` }}></div>
                  <div style={{ position: 'absolute', left: '-5px', top: '-4px', borderTop: `4px solid transparent`, borderBottom: `4px solid transparent`, borderRight: `6px solid ${gold}` }}></div>
                </div>

                <div style={{ fontSize: '22px', fontWeight: 'bold', color: darkBlue, fontStyle: 'italic', marginTop: '5px', textAlign: 'center' }}>
                  attended the Certificate Course in {courseName}
                </div>

                <div style={{ fontSize: '22px', fontWeight: 'bold', color: darkBlue, fontStyle: 'italic', marginTop: '10px' }}>
                  course during {formatMonthYear(cert.startDate)} to {formatMonthYear(cert.endDate)}
                </div>

                <div style={{ fontSize: '22px', fontWeight: 'bold', color: darkBlue, fontStyle: 'italic', marginTop: '10px' }}>
                  and obtained the Grade &quot;{cert.grade}&quot;
                </div>

                <div style={{ fontSize: '22px', fontWeight: 'bold', color: darkBlue, fontStyle: 'italic', marginTop: '10px' }}>
                  in recognition of his/her success this Certificate is awarded
                </div>

                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#111', marginTop: '10px', fontStyle: 'italic', fontFamily: 'cursive, "Times New Roman"' }}>
                  Reg.No. : {cert.registrationNo}
                </div>

              </div>

              {/* Bottom Footer row */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '0' }}>
                {/* Left Side */}
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: '15px' }}>
                  <div style={{ background: 'white', padding: '3px', borderRadius: '4px', border: '1px solid #ddd' }}>
                    {certUrl && <QRCodeSVG value={certUrl} size={60} level="H" includeMargin={false} />}
                    <div style={{ fontSize: '8px', textAlign: 'center', marginTop: '2px', fontWeight: 'bold' }}>Scan to Verify</div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#111' }}>Authorised Training Center</div>
                    <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#111', marginTop: '2px' }}>Mahakali Computer Academy Deesa</div>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#111', marginTop: '6px' }}>Date OF Issue : {formatDate(cert.issueDate)}</div>
                  </div>
                </div>

                {/* Center Side (Legend and Address) */}
                <div style={{ textAlign: 'center', flex: 1, padding: '0 10px' }}>
                  <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#111' }}>-: Legend of Grades:-</div>
                  <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#111', marginTop: '2px' }}>S: 85% and over A: 75%-84% B: 65%-74% C: 55%-64% D: 50%-54%</div>
                  <div style={{ fontSize: '10px', fontWeight: 'bold', color: '#111', marginTop: '10px' }}>
                    H.Office : 3rd Floor ,Deepamit Complex ,Opposite Swaminarayan<br/>
                    Temple Chandralok Road Deesa. 385535.(B.K) Gujarat
                  </div>
                  <div style={{ fontSize: '9px', fontWeight: 'bold', color: '#111', marginTop: '2px' }}>
                    For Verification Contact us : 8160536944,E-Mail:mahakalicomputer123@gmail.com
                  </div>
                </div>

                {/* Right Side (Authorised Signatory) */}
                <div style={{ textAlign: 'center', width: '200px' }}>
                  <div style={{ height: '40px' }}></div> {/* Space for signature */}
                  <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#111' }}>Authorised Signatory</div>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
