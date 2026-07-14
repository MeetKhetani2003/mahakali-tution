"use client";

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function VerifyForm() {
  const searchParams = useSearchParams();
  const idFromUrl = searchParams.get('id');

  const [activeTab, setActiveTab] = useState<'qr' | 'manual'>(idFromUrl ? 'qr' : 'manual');
  
  const [serialNo, setSerialNo] = useState('');
  const [courseId, setCourseId] = useState(''); // Would ideally be a dropdown of courses
  const [registrationNo, setRegistrationNo] = useState('');
  
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (idFromUrl) {
      verifyCertificate({ id: idFromUrl });
    }
  }, [idFromUrl]);

  const verifyCertificate = async (payload: any) => {
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch('/api/certificates/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      if (res.ok && data.valid) {
        setResult(data.certificate);
      } else {
        setError(data.message || 'Certificate not found');
      }
    } catch (err) {
      setError('An error occurred during verification.');
    }
    setLoading(false);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    verifyCertificate({ serialNo, courseId, registrationNo });
  };

  return (
    <div className="container flex items-center justify-center section" style={{ minHeight: '80vh' }}>
      <div className="card" style={{ maxWidth: '600px', width: '100%' }}>
        <h2 className="text-center" style={{ fontSize: '2rem', marginBottom: '1.5rem' }}>Certificate Verification</h2>
        
        <div className="flex justify-center gap-4 mb-8">
          <button 
            className={`btn ${activeTab === 'manual' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('manual')}
          >
            Manual Entry
          </button>
          <button 
            className={`btn ${activeTab === 'qr' ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab('qr')}
          >
            QR Scan ID
          </button>
        </div>

        {activeTab === 'qr' && (
          <div className="text-center mb-4">
            <p style={{ color: 'var(--text-muted)' }}>Scan the QR code on your certificate. If you followed a QR link, verification should happen automatically.</p>
            {idFromUrl && <p className="mt-4"><strong>Scanned ID:</strong> {idFromUrl}</p>}
          </div>
        )}

        {activeTab === 'manual' && (
          <form onSubmit={handleManualSubmit} className="flex flex-col gap-4 mb-4">
            <div>
              <label>Serial No</label>
              <input type="text" value={serialNo} onChange={e => setSerialNo(e.target.value)} required style={{ width: '100%', padding: '0.5rem', marginTop: '0.25rem' }} />
            </div>
            <div>
              <label>Registration No</label>
              <input type="text" value={registrationNo} onChange={e => setRegistrationNo(e.target.value)} required style={{ width: '100%', padding: '0.5rem', marginTop: '0.25rem' }} />
            </div>
            <div>
              <label>Course Object ID (For MVP testing)</label>
              <input type="text" value={courseId} onChange={e => setCourseId(e.target.value)} required style={{ width: '100%', padding: '0.5rem', marginTop: '0.25rem' }} />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Verifying...' : 'Verify Certificate'}
            </button>
          </form>
        )}

        {error && (
          <div style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '1rem', borderRadius: 'var(--radius-md)', textAlign: 'center', marginTop: '1rem' }}>
            <strong>{error}</strong>
          </div>
        )}

        {result && (
          <div style={{ backgroundColor: '#dcfce7', color: '#15803d', padding: '1.5rem', borderRadius: 'var(--radius-md)', marginTop: '2rem' }}>
            <div className="flex items-center justify-center gap-2 mb-4">
              <span style={{ fontSize: '1.5rem' }}>✅</span>
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Valid Certificate</h3>
            </div>
            <ul style={{ listStyleType: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <li><strong>Student Name:</strong> {result.studentName}</li>
              <li><strong>Course:</strong> {result.courseName}</li>
              <li><strong>Duration:</strong> {result.duration}</li>
              <li><strong>Institute:</strong> {result.instituteName}</li>
              <li><strong>Date of Issue:</strong> {new Date(result.dateOfIssue).toLocaleDateString()}</li>
              <li><strong>Serial No:</strong> {result.serialNo}</li>
              <li><strong>Registration No:</strong> {result.registrationNo}</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VerifyCertificatePage() {
  return (
    <Suspense fallback={<div className="container section text-center">Loading...</div>}>
      <VerifyForm />
    </Suspense>
  );
}
