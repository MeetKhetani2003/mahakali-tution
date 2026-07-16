"use client";

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2, Award, Download, CheckCircle2, FileText, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';

const logoPath = '/image_1784024029441.png';

export default function StudentCertificates() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [certificates, setCertificates] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Request Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [reason, setReason] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [certRes, reqRes, courseRes] = await Promise.all([
        fetch('/api/student/certificates'),
        fetch('/api/student/certificate-requests'),
        fetch('/api/student/courses')
      ]);
      if (certRes.ok) setCertificates(await certRes.json());
      if (reqRes.ok) setRequests(await reqRes.json());
      if (courseRes.ok) setCourses(await courseRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const enrolledCourses = courses.filter(c => c.isEnrolled);

  const handleRequestSubmit = async () => {
    if (!selectedCourse) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/student/certificate-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courseId: selectedCourse, reason })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit request');
      
      toast({ title: 'Request Submitted', description: 'Your certificate request is pending admin approval.' });
      setModalOpen(false);
      setSelectedCourse('');
      setReason('');
      fetchData();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">My Certificates</h1>
          <p className="text-muted-foreground mt-1">View your earned certificates and track requests.</p>
        </div>

        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" /> Request Certificate
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request Certificate</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Select Course</label>
                <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select an enrolled course" />
                  </SelectTrigger>
                  <SelectContent>
                    {enrolledCourses.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                    {enrolledCourses.length === 0 && (
                      <SelectItem value="none" disabled>No active enrollments</SelectItem>
                    )}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Reason (Optional)</label>
                <Textarea 
                  placeholder="e.g. Completed all exams and assignments"
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                />
              </div>
              <Button className="w-full" onClick={handleRequestSubmit} disabled={submitting || !selectedCourse}>
                {submitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : 'Submit Request'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Issued Certificates */}
      <div>
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-secondary" /> Issued Certificates
        </h2>
        {certificates.length === 0 ? (
          <div className="bg-white rounded-xl border border-border p-8 text-center text-muted-foreground">
            No certificates issued yet. Submit a request if you have completed a course.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {certificates.map(cert => (
              <div key={cert.id} className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
                <div className="bg-sidebar p-6 text-white text-center relative border-b-4 border-secondary">
                  <Award className="w-16 h-16 text-secondary mx-auto mb-2 opacity-20 absolute top-4 right-4" />
                  <img src={logoPath} alt="Logo" className="w-12 h-12 object-contain bg-white rounded p-1 mx-auto mb-3" />
                  <h3 className="font-heading font-bold text-lg mb-1">{cert.course?.name}</h3>
                  <p className="text-sidebar-foreground/70 text-sm">Certificate of Completion</p>
                </div>
                
                <div className="p-6">
                  <div className="flex items-center gap-2 text-green-600 font-semibold text-sm mb-6 bg-green-50 p-2 rounded justify-center">
                    <CheckCircle2 className="w-4 h-4" /> Verified & Govt. Recognized
                  </div>
                  
                  <div className="space-y-4 mb-6">
                    <div className="flex justify-between border-b border-border border-dashed pb-2">
                      <span className="text-muted-foreground text-sm">Student Name</span>
                      <span className="font-bold text-sm">{cert.studentName || user?.name}</span>
                    </div>
                    <div className="flex justify-between border-b border-border border-dashed pb-2">
                      <span className="text-muted-foreground text-sm">Serial No.</span>
                      <span className="font-mono font-bold text-sm bg-muted px-2 py-0.5 rounded">{cert.serialNo}</span>
                    </div>
                    <div className="flex justify-between border-b border-border border-dashed pb-2">
                      <span className="text-muted-foreground text-sm">Registration No.</span>
                      <span className="font-mono font-bold text-sm">{cert.registrationNo}</span>
                    </div>
                    <div className="flex justify-between pb-2">
                      <span className="text-muted-foreground text-sm">Issue Date</span>
                      <span className="font-bold text-sm">{new Date(cert.issueDate).toLocaleDateString('en-GB')}</span>
                    </div>
                  </div>

                  <Button className="w-full font-bold" onClick={() => window.open(`/certificates/${cert.id}/print`, '_blank')}>
                    <Download className="w-4 h-4 mr-2" /> View / Download PDF
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Pending Requests */}
      {requests.length > 0 && (
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-muted-foreground" /> Certificate Requests
          </h2>
          <div className="bg-white rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted text-muted-foreground uppercase text-xs">
                <tr>
                  <th className="px-6 py-4">Course</th>
                  <th className="px-6 py-4">Request Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Admin Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {requests.map(req => (
                  <tr key={req.id}>
                    <td className="px-6 py-4 font-medium">{req.course?.name}</td>
                    <td className="px-6 py-4">{new Date(req.createdAt).toLocaleDateString('en-GB')}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        req.status === 'approved' ? 'bg-green-100 text-green-700' :
                        req.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {req.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{req.adminNote || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
