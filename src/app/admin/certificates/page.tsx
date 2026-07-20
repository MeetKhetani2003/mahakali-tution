'use client';

import React, { useState, useEffect } from 'react';
import { Loader2, Plus, Printer, Mail, Check, X, Eye } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Textarea } from '@/components/ui/textarea';

export default function AdminCertificates() {
  const [certificates, setCertificates] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [marksheets, setMarksheets] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingRequestId, setPendingRequestId] = useState<string | null>(null);
  const { toast } = useToast();

  const [newCert, setNewCert] = useState({
    userId: '',
    studentName: '',
    courseId: '',
    serialNo: '',
    registrationNo: '',
    duration: '3 Month',
    startDate: '',
    endDate: '',
    issueDate: '',
    grade: 'A',
    includeMarksheet: false,
    marksheetId: '',
    emailToSend: '',
    studentPhotoId: ''
  });

  const [uploadingImage, setUploadingImage] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    
    setUploadingImage(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload/gridfs', { method: 'POST', body: formData });
      if (res.ok) {
        const data = await res.json();
        setNewCert(prev => ({ ...prev, studentPhotoId: data.id }));
        toast({ title: 'Photo uploaded successfully' });
      } else {
        throw new Error('Upload failed');
      }
    } catch (err) {
      toast({ title: 'Upload error', variant: 'destructive' });
    }
    setUploadingImage(false);
  };

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [certRes, courseRes, markRes, reqRes] = await Promise.all([
        fetch('/api/admin/certificates'),
        fetch('/api/courses'),
        fetch('/api/admin/marksheets'),
        fetch('/api/admin/certificate-requests')
      ]);
      
      if (certRes.ok) setCertificates(await certRes.json());
      if (courseRes.ok) setCourses(await courseRes.json());
      if (markRes.ok) setMarksheets(await markRes.json());
      if (reqRes.ok) setRequests(await reqRes.json());
    } catch (e) {
      toast({ title: 'Error loading data', variant: 'destructive' });
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleGenerate = async () => {
    if (!newCert.studentName || !newCert.courseId || !newCert.serialNo || !newCert.registrationNo || !newCert.startDate || !newCert.endDate || !newCert.issueDate) {
      toast({ title: "Validation Error", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: any = { ...newCert };
      if (!payload.includeMarksheet) delete payload.marksheetId;

      const res = await fetch('/api/admin/certificates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        const generatedCert = await res.json();

        // If this generation was triggered by approving a request, complete the approval now
        if (pendingRequestId) {
          await fetch(`/api/admin/certificate-requests/${pendingRequestId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'approved', adminNote: 'Certificate generated successfully.' })
          });
          setPendingRequestId(null);
        }

        toast({ title: "Certificate Generated Successfully!" });
        setModalOpen(false);
        fetchData();
        
        // Open email client if email was provided
        if (newCert.emailToSend) {
          const certUrl = `${window.location.origin}/certificates/${generatedCert.id}/print`;
          const subject = encodeURIComponent('Your Certificate from Mahakali Computer Academy');
          const body = encodeURIComponent(`Hello,\n\nCongratulations on completing your course! You can view and download your certificate here:\n${certUrl}\n\nBest Regards,\nMahakali Computer Academy`);
          window.open(`mailto:${newCert.emailToSend}?subject=${subject}&body=${body}`);
        }
      } else {
        const err = await res.json();
        toast({ title: "Failed to generate", description: err.error, variant: "destructive" });
      }
    } catch (e) {
      toast({ title: "Error", variant: "destructive" });
    }
    setIsSubmitting(false);
  };

  const handleRequestAction = async (requestId: string, status: string, studentName: string, courseId: string, userId?: string) => {
    if (status === 'approved') {
      // Defer the API call. Open modal first.
      setNewCert(prev => ({
        ...prev,
        userId: userId || '',
        studentName: studentName,
        courseId: courseId
      }));
      setPendingRequestId(requestId);
      setModalOpen(true);
      return;
    }

    // Direct API call for rejection
    try {
      const note = prompt(`Enter a note for the student (optional) - ${status.toUpperCase()}:`);
      if (note === null) return; // user cancelled prompt

      const res = await fetch(`/api/admin/certificate-requests/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, adminNote: note })
      });

      if (res.ok) {
        toast({ title: `Request ${status} successfully.` });
        fetchData();
      } else {
        toast({ title: 'Failed to update request', variant: 'destructive' });
      }
    } catch (e) {
      toast({ title: 'Error updating request', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-heading font-bold text-foreground">Certificates</h1>
        <Button onClick={() => {
          // Clear pre-filled
          setNewCert(prev => ({ ...prev, userId: '', studentName: '', courseId: '', emailToSend: '' }));
          setModalOpen(true);
        }}>
          <Plus className="w-4 h-4 mr-2" /> Generate Certificate
        </Button>
      </div>

      <Tabs defaultValue="certificates" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="certificates">Generated Certificates</TabsTrigger>
          <TabsTrigger value="requests">
            Certificate Requests
            {requests.filter(r => r.status === 'pending').length > 0 && (
              <span className="ml-2 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                {requests.filter(r => r.status === 'pending').length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="certificates">
          <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
            {isLoading ? (
              <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : certificates.length === 0 ? (
              <div className="text-center p-12 text-muted-foreground border-2 border-dashed rounded-lg m-6">
                No certificates generated yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted text-muted-foreground uppercase text-xs">
                    <tr>
                      <th className="px-6 py-4">Serial No</th>
                      <th className="px-6 py-4">Reg No</th>
                      <th className="px-6 py-4">Student</th>
                      <th className="px-6 py-4">Course</th>
                      <th className="px-6 py-4">Issue Date</th>
                      <th className="px-6 py-4">Grade</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {certificates.map(cert => (
                      <tr key={cert.id} className="hover:bg-muted/50">
                        <td className="px-6 py-4 font-mono font-bold text-primary">{cert.serialNo}</td>
                        <td className="px-6 py-4 font-mono">{cert.registrationNo}</td>
                        <td className="px-6 py-4 font-medium">{cert.studentName || cert.user?.name}</td>
                        <td className="px-6 py-4">{cert.course?.shortName || cert.course?.name}</td>
                        <td className="px-6 py-4">{new Date(cert.issueDate).toLocaleDateString()}</td>
                        <td className="px-6 py-4 font-bold">{cert.grade}</td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/certificates/${cert.id}/print`} target="_blank">
                              <Printer className="w-4 h-4 mr-1" /> View/Print
                            </Link>
                          </Button>
                          <Button variant="secondary" size="sm" onClick={() => {
                             const certUrl = `${window.location.origin}/certificates/${cert.id}/print`;
                             const subject = encodeURIComponent('Your Certificate from Mahakali Computer Academy');
                             const body = encodeURIComponent(`Hello ${cert.user?.name},\n\nCongratulations on completing your course! You can view and print your certificate here:\n${certUrl}\n\nBest Regards,\nMahakali Computer Academy`);
                             window.open(`mailto:?subject=${subject}&body=${body}`);
                          }}>
                            <Mail className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="requests">
          <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
            {isLoading ? (
              <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : requests.length === 0 ? (
              <div className="text-center p-12 text-muted-foreground border-2 border-dashed rounded-lg m-6">
                No certificate requests yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted text-muted-foreground uppercase text-xs">
                    <tr>
                      <th className="px-6 py-4">Student</th>
                      <th className="px-6 py-4">Course</th>
                      <th className="px-6 py-4">Reason</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {requests.map(req => (
                      <tr key={req.id} className="hover:bg-muted/50">
                        <td className="px-6 py-4 font-medium">{req.user?.name}</td>
                        <td className="px-6 py-4">{req.course?.name}</td>
                        <td className="px-6 py-4 text-muted-foreground text-xs max-w-xs truncate">{req.reason || '-'}</td>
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
                        <td className="px-6 py-4 text-right space-x-2">
                          {req.status === 'pending' && (
                            <>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="text-green-600 border-green-200 hover:bg-green-50"
                                onClick={() => handleRequestAction(req.id, 'approved', req.user?.name, req.courseId, req.userId)}
                              >
                                <Check className="w-4 h-4 mr-1" /> Approve
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="text-red-600 border-red-200 hover:bg-red-50"
                                onClick={() => handleRequestAction(req.id, 'rejected', req.user?.name, req.courseId, req.userId)}
                              >
                                <X className="w-4 h-4 mr-1" /> Reject
                              </Button>
                            </>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={modalOpen} onOpenChange={(open) => {
        setModalOpen(open);
        if (!open) setPendingRequestId(null);
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Generate New Certificate</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 pt-4">
            <div>
              <label className="text-sm font-semibold mb-1 block">Student Full Name *</label>
              <input 
                type="text" 
                className="w-full px-3 py-2 border border-border rounded-md"
                value={newCert.studentName}
                onChange={(e) => setNewCert({...newCert, studentName: e.target.value})}
                placeholder="e.g. Parmar Chiragkumar Ashokbhai"
              />
            </div>

            <div>
              <label className="text-sm font-semibold mb-1 block">Select Course *</label>
              <Select value={newCert.courseId} onValueChange={(val) => setNewCert({...newCert, courseId: val})}>
                <SelectTrigger><SelectValue placeholder="Search Course..." /></SelectTrigger>
                <SelectContent>
                  {courses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold mb-1 block">Serial No *</label>
                <input 
                  type="text" 
                  className="w-full px-3 py-2 border border-border rounded-md"
                  value={newCert.serialNo}
                  onChange={(e) => setNewCert({...newCert, serialNo: e.target.value})}
                  placeholder="e.g. 131"
                />
              </div>
              <div>
                <label className="text-sm font-semibold mb-1 block">Registration No *</label>
                <input 
                  type="text" 
                  className="w-full px-3 py-2 border border-border rounded-md"
                  value={newCert.registrationNo}
                  onChange={(e) => setNewCert({...newCert, registrationNo: e.target.value})}
                  placeholder="e.g. 260415131"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold mb-1 block">Course Start Date *</label>
                <input 
                  type="date" 
                  className="w-full px-3 py-2 border border-border rounded-md"
                  value={newCert.startDate}
                  onChange={(e) => setNewCert({...newCert, startDate: e.target.value})}
                />
              </div>
              <div>
                <label className="text-sm font-semibold mb-1 block">Course End Date *</label>
                <input 
                  type="date" 
                  className="w-full px-3 py-2 border border-border rounded-md"
                  value={newCert.endDate}
                  onChange={(e) => setNewCert({...newCert, endDate: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-semibold mb-1 block">Duration</label>
                <input 
                  type="text" 
                  className="w-full px-3 py-2 border border-border rounded-md"
                  value={newCert.duration}
                  onChange={(e) => setNewCert({...newCert, duration: e.target.value})}
                  placeholder="e.g. 3 Month"
                />
              </div>
              <div>
                <label className="text-sm font-semibold mb-1 block">Grade</label>
                <Select value={newCert.grade} onValueChange={(val) => setNewCert({...newCert, grade: val})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="S">S</SelectItem>
                    <SelectItem value="A">A</SelectItem>
                    <SelectItem value="B">B</SelectItem>
                    <SelectItem value="C">C</SelectItem>
                    <SelectItem value="D">D</SelectItem>
                    <SelectItem value="F">F</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-semibold mb-1 block">Issue Date *</label>
                <input 
                  type="date" 
                  className="w-full px-3 py-2 border border-border rounded-md"
                  value={newCert.issueDate}
                  onChange={(e) => setNewCert({...newCert, issueDate: e.target.value})}
                />
              </div>
            </div>

            <div className="border border-border p-4 rounded-lg bg-muted/20">
              <label className="flex items-center gap-2 font-semibold cursor-pointer mb-2">
                <input 
                  type="checkbox" 
                  className="w-4 h-4"
                  checked={newCert.includeMarksheet}
                  onChange={(e) => setNewCert({...newCert, includeMarksheet: e.target.checked})}
                />
                Include Marksheet on Certificate?
              </label>
              
              {newCert.includeMarksheet && (
                <div className="mt-3">
                  <label className="text-sm font-semibold mb-1 block">Select Marksheet to Attach *</label>
                  <Select value={newCert.marksheetId} onValueChange={(val) => setNewCert({...newCert, marksheetId: val})}>
                    <SelectTrigger><SelectValue placeholder="Search Marksheets..." /></SelectTrigger>
                    <SelectContent>
                      {marksheets
                        .filter(m => (!newCert.userId || m.userId === newCert.userId) && (!newCert.courseId || m.courseId === newCert.courseId))
                        .map(m => (
                          <SelectItem key={m.id} value={m.id}>
                            Roll: {m.rollNumber} - Total: {m.obtainedMarks}/{m.totalMarks} (Grade {m.grade})
                          </SelectItem>
                        ))
                      }
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground mt-1">Only showing marksheets that match the selected student and course.</p>
                </div>
              )}
            </div>

            <div className="border border-border p-3 rounded-md bg-muted/20">
              <label className="text-sm font-semibold mb-1 block">Student Photo (Optional - for CCC)</label>
              <div className="flex items-center gap-4">
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                />
                {uploadingImage && <Loader2 className="w-4 h-4 animate-spin text-primary" />}
                {newCert.studentPhotoId && <span className="text-xs text-green-600 font-semibold">✓ Photo Uploaded</span>}
              </div>
              <p className="text-xs text-muted-foreground mt-1">If you attach a marksheet with a photo, that photo will be used automatically.</p>
            </div>

            <div>
              <label className="text-sm font-semibold mb-1 block">Email Address (Optional)</label>
              <input 
                type="email" 
                className="w-full px-3 py-2 border border-border rounded-md"
                value={newCert.emailToSend}
                onChange={(e) => setNewCert({...newCert, emailToSend: e.target.value})}
                placeholder="Where should this be sent? (Will not appear on certificate)"
              />
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-border mt-4">
              <Button variant="outline" onClick={() => { setModalOpen(false); setPendingRequestId(null); }}>Cancel</Button>
              <Button onClick={handleGenerate} disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Printer className="w-4 h-4 mr-2" />}
                Generate & Save
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
