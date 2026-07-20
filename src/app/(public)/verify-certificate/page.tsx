"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Search, CheckCircle, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function VerifyCertificatePage() {
  const [serialNo, setSerialNo] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serialNo.trim()) return;
    
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/certificates/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ serialNo: serialNo.trim() })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || data.message || 'Verification failed');
      }
      
      setResult({ ...data.certificate, type: data.type });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] py-16 px-4 bg-gray-50 flex items-center justify-center">
      <div className="max-w-xl w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-[#1a237e] p-8 text-center text-white">
          <h1 className="text-3xl font-heading font-bold mb-2">Verify Document</h1>
          <p className="text-blue-100">Enter the certificate or marksheet serial number to verify authenticity.</p>
        </div>
        
        <div className="p-8">
          <form onSubmit={handleVerify} className="flex gap-3 mb-8">
            <Input
              placeholder="e.g. MCA-2025-XXXX"
              value={serialNo}
              onChange={(e) => setSerialNo(e.target.value)}
              className="flex-1 text-lg py-6 px-4"
            />
            <Button type="submit" disabled={loading || !serialNo.trim()} className="py-6 px-6 bg-[#1a237e] hover:bg-blue-900">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5 mr-2" />}
              Verify
            </Button>
          </form>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Verification Failed</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {result && (
            <div className="border border-green-200 bg-green-50 rounded-xl p-6">
              <div className="flex items-center gap-3 text-green-700 font-bold text-lg mb-6 border-b border-green-200 pb-4">
                <CheckCircle className="w-6 h-6" />
                Valid {result.type === 'marksheet' ? 'Marksheet' : 'Certificate'} Found
              </div>
              
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row justify-between">
                  <span className="text-gray-500 font-medium">Student Name:</span>
                  <span className="font-bold text-gray-900">{result.studentName}</span>
                </div>
                <div className="flex flex-col sm:flex-row justify-between">
                  <span className="text-gray-500 font-medium">Course:</span>
                  <span className="font-bold text-gray-900">{result.courseName}</span>
                </div>
                <div className="flex flex-col sm:flex-row justify-between">
                  <span className="text-gray-500 font-medium">Serial No:</span>
                  <span className="font-bold text-gray-900">{result.serialNo}</span>
                </div>
                <div className="flex flex-col sm:flex-row justify-between">
                  <span className="text-gray-500 font-medium">Issue Date:</span>
                  <span className="font-bold text-gray-900">{new Date(result.issueDate).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="mt-8 text-center">
                <Button 
                  onClick={() => window.open(`/${result.type}s/${result.id}/print`, '_blank')}
                  className="bg-green-600 hover:bg-green-700 w-full font-bold py-6 text-lg"
                >
                  View / Download {result.type === 'marksheet' ? 'Marksheet' : 'Certificate'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
