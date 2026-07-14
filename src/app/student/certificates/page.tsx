"use client";

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useListCertificates } from '@/lib/api-mock';
import { Loader2, Award, Download, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
const logoPath = '/image_1784024029441.png';;

export default function StudentCertificates() {
  const { user } = useAuth();
  const { data: certsData, isLoading } = useListCertificates({ studentId: user?.id });

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  const certificates = certsData || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">My Certificates</h1>
        <p className="text-muted-foreground mt-1">Download and verify your earned certificates.</p>
      </div>

      {certificates.length === 0 ? (
        <div className="bg-white rounded-xl border border-border p-12 text-center">
          <Award className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">No Certificates Yet</h2>
          <p className="text-muted-foreground">Complete a course and pass the final exam to earn your certificate.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {certificates.map(cert => (
            <div key={cert.id} className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
              <div className="bg-sidebar p-6 text-white text-center relative border-b-4 border-secondary">
                <Award className="w-16 h-16 text-secondary mx-auto mb-2 opacity-20 absolute top-4 right-4" />
                <img src={logoPath} alt="Logo" className="w-12 h-12 object-contain bg-white rounded p-1 mx-auto mb-3" />
                <h3 className="font-heading font-bold text-lg mb-1">{cert.courseName}</h3>
                <p className="text-sidebar-foreground/70 text-sm">Certificate of Completion</p>
              </div>
              
              <div className="p-6">
                <div className="flex items-center gap-2 text-green-600 font-semibold text-sm mb-6 bg-green-50 p-2 rounded justify-center">
                  <CheckCircle2 className="w-4 h-4" /> Verified & Govt. Recognized
                </div>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between border-b border-border border-dashed pb-2">
                    <span className="text-muted-foreground text-sm">Student Name</span>
                    <span className="font-bold text-sm">{cert.studentName}</span>
                  </div>
                  <div className="flex justify-between border-b border-border border-dashed pb-2">
                    <span className="text-muted-foreground text-sm">Certificate No.</span>
                    <span className="font-mono font-bold text-sm bg-muted px-2 py-0.5 rounded">{cert.certificateNumber}</span>
                  </div>
                  <div className="flex justify-between border-b border-border border-dashed pb-2">
                    <span className="text-muted-foreground text-sm">Registration No.</span>
                    <span className="font-mono font-bold text-sm">{cert.registrationNumber}</span>
                  </div>
                  <div className="flex justify-between pb-2">
                    <span className="text-muted-foreground text-sm">Issue Date</span>
                    <span className="font-bold text-sm">{new Date(cert.issuedAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <Button className="w-full font-bold" onClick={() => window.open(cert.pdfUrl || '#', '_blank')}>
                  <Download className="w-4 h-4 mr-2" /> Download PDF
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
