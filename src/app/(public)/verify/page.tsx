"use client";

import React, { useState } from 'react';
import { useVerifyCertificate } from '@/lib/api-mock';
import { Search, Award, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
const logoPath = '/image_1784024029441.png';;

export default function Verify() {
  const [certNumber, setCertNumber] = useState('');
  const [regNumber, setRegNumber] = useState('');
  const [searchParams, setSearchParams] = useState<{ certificateNumber?: string, registrationNumber?: string } | null>(null);

  const { data: certificate, isLoading, isError, error, isSuccess } = useVerifyCertificate(
    searchParams || {}, 
    { query: { enabled: !!searchParams, retry: false } }
  );

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certNumber && !regNumber) return;
    
    setSearchParams({
      ...(certNumber ? { certificateNumber: certNumber } : {}),
      ...(regNumber ? { registrationNumber: regNumber } : {})
    });
  };

  return (
    <div className="pb-20 bg-muted/20 min-h-[calc(100vh-200px)]">
      {/* Page Header */}
      <div className="bg-sidebar py-12 text-center border-b-[6px] border-secondary">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl md:text-4xl font-heading font-bold text-white mb-2">Certificate Verification</h1>
          <p className="text-sidebar-foreground/80 max-w-xl mx-auto text-sm md:text-base">
            Verify the authenticity of Mahakali Computer Academy certificates online.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 mt-12 max-w-3xl">
        <div className="bg-white rounded-2xl shadow-md border border-border p-6 md:p-10">
          
          <div className="flex justify-center mb-8">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
              <Award className="w-8 h-8 text-primary" />
            </div>
          </div>

          <form onSubmit={handleVerify} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">Certificate Number</label>
                <Input 
                  placeholder="e.g. MCA/2023/001" 
                  value={certNumber}
                  onChange={(e) => setCertNumber(e.target.value)}
                  className="bg-muted/50 h-12"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-foreground">OR Registration Number</label>
                <Input 
                  placeholder="e.g. REG-4589" 
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value)}
                  className="bg-muted/50 h-12"
                />
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={isLoading || (!certNumber && !regNumber)}
              className="w-full h-12 text-base font-bold bg-primary hover:bg-primary/90"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Search className="w-5 h-5 mr-2" />}
              Verify Now
            </Button>
          </form>

          {/* Results Area */}
          <div className="mt-10 pt-10 border-t border-border">
            {isLoading && (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Verifying details with our database...</p>
              </div>
            )}

            {isError && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-6 text-center">
                <XCircle className="w-12 h-12 text-destructive mx-auto mb-3" />
                <h3 className="text-lg font-bold text-destructive mb-1">Verification Failed</h3>
                <p className="text-sm text-destructive/80">No matching certificate found. Please check the numbers and try again.</p>
              </div>
            )}

            {isSuccess && certificate && (
              <div className="bg-green-50 border border-green-200 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-green-600 px-6 py-4 flex items-center justify-between text-white">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-6 h-6" />
                    <span className="font-bold text-lg tracking-wide">VERIFIED GENUINE</span>
                  </div>
                  <Award className="w-6 h-6 opacity-50" />
                </div>
                
                <div className="p-6 md:p-8 flex flex-col md:flex-row gap-8 items-center md:items-start">
                  <div className="shrink-0 text-center">
                    <img src={logoPath} alt="Logo" className="w-24 h-24 object-contain mx-auto mb-2" />
                    <p className="text-[10px] font-bold text-primary uppercase">Mahakali Academy</p>
                  </div>
                  
                  <div className="flex-1 w-full space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Student Name</p>
                      <p className="text-xl font-bold text-foreground">{certificate.studentName}</p>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Course Details</p>
                        <p className="font-semibold text-foreground">{certificate.courseName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Issue Date</p>
                        <p className="font-semibold text-foreground">
                          {new Date(certificate.issuedAt).toLocaleDateString('en-IN', {
                            day: 'numeric', month: 'long', year: 'numeric'
                          })}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Certificate No.</p>
                        <p className="font-mono text-sm bg-white border border-border px-2 py-1 rounded w-fit">{certificate.certificateNumber}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Registration No.</p>
                        <p className="font-mono text-sm bg-white border border-border px-2 py-1 rounded w-fit">{certificate.registrationNumber}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
