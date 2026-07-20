"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Loader2, Phone, Mail, FileText, UserPlus } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

export default function AdminAdmissions() {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const [selectedAdm, setSelectedAdm] = useState<any>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [newStatus, setNewStatus] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState(false);

  // New Admission State
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newAdm, setNewAdm] = useState({ name: '', fatherName: '', motherName: '', dob: '', gender: '', phone: '', whatsappNumber: '', email: '', address: '', city: '', pincode: '', courseId: 'all', qualification: '', notes: '' });
  const [adminPhotoFile, setAdminPhotoFile] = useState<File | null>(null);
  const [adminPhotoPreview, setAdminPhotoPreview] = useState<string | null>(null);
  const adminFileRef = useRef<HTMLInputElement>(null);
  const [courses, setCourses] = useState<any[]>([]);

  const fetchCourses = async () => {
    try {
      const res = await fetch('/api/courses');
      const data = await res.json();
      if (Array.isArray(data)) setCourses(data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchAdmissions = async () => {
    setIsLoading(true);
    try {
      const url = statusFilter !== 'all' ? `/api/admin/admissions?status=${statusFilter}` : '/api/admin/admissions';
      const res = await fetch(url);
      const data = await res.json();
      if (Array.isArray(data)) setAdmissions(data);
    } catch (e) {
      console.error(e);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchAdmissions();
  }, [statusFilter]);

  const handleUpdate = async () => {
    if (!selectedAdm || !newStatus) return;
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/admin/admissions/${selectedAdm.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, notes })
      });
      if (res.ok) {
        toast({ title: "Admission Updated" });
        setModalOpen(false);
        fetchAdmissions();
      } else {
        toast({ title: "Failed to update", variant: "destructive" });
      }
    } catch (e) {
      toast({ title: "Error", variant: "destructive" });
    }
    setIsUpdating(false);
  };

  const handleAdminPhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAdminPhotoFile(file);
      const reader = new FileReader();
      reader.onload = () => setAdminPhotoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleAddAdmission = async () => {
    if (!newAdm.name || !newAdm.phone) {
      toast({ title: "Validation Error", description: "Name and Phone are required", variant: "destructive" });
      return;
    }
    
    setIsUpdating(true);
    try {
      let photoUrl = '';

      // Upload photo to GridFS if selected
      if (adminPhotoFile) {
        const fileData = new FormData();
        fileData.append('file', adminPhotoFile);
        const uploadRes = await fetch('/api/upload/gridfs', { method: 'POST', body: fileData });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          photoUrl = '/api/images/' + uploadData.id;
        }
      }

      const payload = {
        ...newAdm,
        photoUrl: photoUrl || undefined,
        courseId: newAdm.courseId === 'all' ? null : newAdm.courseId
      };
      
      const res = await fetch('/api/admin/admissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        toast({ title: "Admission Created" });
        setAddModalOpen(false);
        setNewAdm({ name: '', fatherName: '', motherName: '', dob: '', gender: '', phone: '', whatsappNumber: '', email: '', address: '', city: '', pincode: '', courseId: 'all', qualification: '', notes: '' });
        setAdminPhotoFile(null);
        setAdminPhotoPreview(null);
        fetchAdmissions();
      } else {
        toast({ title: "Failed to create", variant: "destructive" });
      }
    } catch (e) {
      toast({ title: "Error", variant: "destructive" });
    }
    setIsUpdating(false);
  };

  const handleEnroll = async () => {
    if (!selectedAdm) return;
    if (!confirm(`Are you sure you want to officially enroll ${selectedAdm.name}? This will create a student account and grant them course access.`)) return;
    
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/admin/admissions/${selectedAdm.id}/enroll`, {
        method: 'POST'
      });
      if (res.ok) {
        toast({ title: "Student Enrolled Successfully!", description: "Account generated and course access granted." });
        setModalOpen(false);
        fetchAdmissions();
      } else {
        const errorData = await res.json();
        toast({ title: "Enrollment Failed", description: errorData.error || "Unknown error", variant: "destructive" });
      }
    } catch (e) {
      toast({ title: "Error", variant: "destructive" });
    }
    setIsUpdating(false);
  };

  const getStatusColor = (s: string) => {
    switch(s) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'contacted': return 'bg-blue-100 text-blue-800';
      case 'enrolled': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const openModal = (adm: any) => {
    setSelectedAdm(adm);
    setNewStatus(adm.status);
    setNotes(adm.notes || '');
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-heading font-bold text-foreground">Admissions & Inquiries</h1>
        
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="contacted">Contacted</SelectItem>
            <SelectItem value="enrolled">Enrolled</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>

        <Button onClick={() => setAddModalOpen(true)} className="w-full sm:w-auto">
          <UserPlus className="w-4 h-4 mr-2" /> New Admission
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border p-6">
        {isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : admissions.length === 0 ? (
          <div className="text-center p-12 text-muted-foreground border-2 border-dashed rounded-lg">
            No inquiries found.
          </div>
        ) : (
          <div className="border border-border rounded-lg overflow-hidden">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Course/Inquiry</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {admissions.map(adm => (
                  <tr key={adm.id} className="hover:bg-muted/50">
                    <td className="px-4 py-3 whitespace-nowrap">{new Date(adm.createdAt).toLocaleDateString()}</td>
                    <td className="px-4 py-3 font-medium">{adm.name}</td>
                    <td className="px-4 py-3">{adm.course?.name || 'General Inquiry'}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col text-xs space-y-1">
                        {adm.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {adm.phone}</span>}
                        {adm.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {adm.email}</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded text-xs font-semibold capitalize ${getStatusColor(adm.status)}`}>
                        {adm.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="outline" size="sm" onClick={() => openModal(adm)}>
                        Review
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review Admission Inquiry</DialogTitle>
          </DialogHeader>
          
          {selectedAdm && (
            <div className="space-y-4 pt-4">
              <div className="bg-muted p-4 rounded-lg space-y-2 text-sm max-h-[40vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex justify-between"><span className="font-semibold text-muted-foreground">Name:</span> <span className="font-medium">{selectedAdm.name}</span></div>
                    <div className="flex justify-between"><span className="font-semibold text-muted-foreground">Father Name:</span> <span>{selectedAdm.fatherName || 'N/A'}</span></div>
                    <div className="flex justify-between"><span className="font-semibold text-muted-foreground">Mother Name:</span> <span>{selectedAdm.motherName || 'N/A'}</span></div>
                    <div className="flex justify-between"><span className="font-semibold text-muted-foreground">DOB:</span> <span>{selectedAdm.dob || 'N/A'}</span></div>
                    <div className="flex justify-between"><span className="font-semibold text-muted-foreground">Gender:</span> <span>{selectedAdm.gender || 'N/A'}</span></div>
                    <div className="flex justify-between"><span className="font-semibold text-muted-foreground">Qualification:</span> <span>{selectedAdm.qualification || 'N/A'}</span></div>
                    <div className="flex justify-between"><span className="font-semibold text-muted-foreground">Course:</span> <span>{selectedAdm.course?.name || 'General Inquiry'}</span></div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between"><span className="font-semibold text-muted-foreground">Phone:</span> <span>{selectedAdm.phone}</span></div>
                    <div className="flex justify-between"><span className="font-semibold text-muted-foreground">WhatsApp:</span> <span>{selectedAdm.whatsappNumber || 'N/A'}</span></div>
                    <div className="flex justify-between"><span className="font-semibold text-muted-foreground">Email:</span> <span>{selectedAdm.email || 'N/A'}</span></div>
                    <div className="flex justify-between"><span className="font-semibold text-muted-foreground">City:</span> <span>{selectedAdm.city || 'N/A'}</span></div>
                    <div className="flex justify-between"><span className="font-semibold text-muted-foreground">Pincode:</span> <span>{selectedAdm.pincode || 'N/A'}</span></div>
                  </div>
                </div>
                
                <div className="pt-2 mt-2 border-t border-border">
                  <div className="font-semibold text-muted-foreground mb-1">Address:</div>
                  <div className="bg-white p-2 rounded border border-border whitespace-pre-wrap">{selectedAdm.address || 'N/A'}</div>
                </div>

                {selectedAdm.photoUrl && (
                  <div className="pt-2 mt-2 border-t border-border">
                     <div className="font-semibold text-muted-foreground mb-1">Photo URL:</div>
                     <a href={selectedAdm.photoUrl} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline break-all">{selectedAdm.photoUrl}</a>
                  </div>
                )}
                
                {selectedAdm.message && (
                  <div className="pt-2 mt-2 border-t border-border">
                    <div className="font-semibold text-muted-foreground mb-1">Message from student:</div>
                    <div className="bg-white p-2 rounded border border-border whitespace-pre-wrap">{selectedAdm.message}</div>
                  </div>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold mb-1 block">Update Status</label>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="contacted">Contacted</SelectItem>
                    <SelectItem value="enrolled">Enrolled</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-semibold mb-1 block">Admin Notes</label>
                <Textarea 
                  value={notes} 
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Record call summaries, next steps, etc."
                  rows={3}
                />
              </div>

              <div className="flex flex-col gap-2 pt-4 border-t border-border">
                {/* ENROLL BUTTON */}
                {selectedAdm.status !== 'enrolled' && selectedAdm.courseId && (
                  <Button 
                    className="w-full bg-green-600 hover:bg-green-700 text-white" 
                    onClick={handleEnroll} 
                    disabled={isUpdating}
                  >
                    {isUpdating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <UserPlus className="w-4 h-4 mr-2" />}
                    Enroll Student & Create Account
                  </Button>
                )}
                
                <div className="flex justify-end gap-2 mt-2">
                  <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
                  <Button onClick={handleUpdate} disabled={isUpdating}>
                    {isUpdating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <FileText className="w-4 h-4 mr-2" />}
                    Save Notes & Status
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Admission</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 pt-4">
            <h3 className="font-bold text-sm border-b pb-2">Personal Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold mb-1 block">Student Name *</label>
                <input type="text" className="w-full px-3 py-2 border border-border rounded-md" value={newAdm.name} onChange={(e) => setNewAdm({...newAdm, name: e.target.value})} />
              </div>
              <div>
                <label className="text-sm font-semibold mb-1 block">Father Name</label>
                <input type="text" className="w-full px-3 py-2 border border-border rounded-md" value={newAdm.fatherName} onChange={(e) => setNewAdm({...newAdm, fatherName: e.target.value})} />
              </div>
              <div>
                <label className="text-sm font-semibold mb-1 block">Mother Name</label>
                <input type="text" className="w-full px-3 py-2 border border-border rounded-md" value={newAdm.motherName} onChange={(e) => setNewAdm({...newAdm, motherName: e.target.value})} />
              </div>
              <div>
                <label className="text-sm font-semibold mb-1 block">Date of Birth</label>
                <input type="date" className="w-full px-3 py-2 border border-border rounded-md" value={newAdm.dob} onChange={(e) => setNewAdm({...newAdm, dob: e.target.value})} />
              </div>
              <div>
                <label className="text-sm font-semibold mb-1 block">Gender</label>
                <Select value={newAdm.gender} onValueChange={(val) => setNewAdm({...newAdm, gender: val})}>
                  <SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-semibold mb-1 block">Qualification</label>
                <Select value={newAdm.qualification} onValueChange={(val) => setNewAdm({...newAdm, qualification: val})}>
                  <SelectTrigger><SelectValue placeholder="Select qualification" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="8th Pass">8th Pass</SelectItem>
                    <SelectItem value="10th Pass">10th Pass</SelectItem>
                    <SelectItem value="12th Pass">12th Pass</SelectItem>
                    <SelectItem value="Graduate">Graduate</SelectItem>
                    <SelectItem value="Post Graduate">Post Graduate</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <h3 className="font-bold text-sm border-b pb-2 pt-2">Contact & Address</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold mb-1 block">Mobile Number *</label>
                <input type="tel" className="w-full px-3 py-2 border border-border rounded-md" value={newAdm.phone} onChange={(e) => setNewAdm({...newAdm, phone: e.target.value})} />
              </div>
              <div>
                <label className="text-sm font-semibold mb-1 block">WhatsApp Number</label>
                <input type="tel" className="w-full px-3 py-2 border border-border rounded-md" value={newAdm.whatsappNumber} onChange={(e) => setNewAdm({...newAdm, whatsappNumber: e.target.value})} />
              </div>
              <div className="col-span-2">
                <label className="text-sm font-semibold mb-1 block">Email (Optional)</label>
                <input type="email" className="w-full px-3 py-2 border border-border rounded-md" value={newAdm.email} onChange={(e) => setNewAdm({...newAdm, email: e.target.value})} />
              </div>
              <div className="col-span-2">
                <label className="text-sm font-semibold mb-1 block">Address</label>
                <Textarea value={newAdm.address} onChange={(e) => setNewAdm({...newAdm, address: e.target.value})} placeholder="Full address" rows={2} />
              </div>
              <div>
                <label className="text-sm font-semibold mb-1 block">City</label>
                <input type="text" className="w-full px-3 py-2 border border-border rounded-md" value={newAdm.city} onChange={(e) => setNewAdm({...newAdm, city: e.target.value})} />
              </div>
              <div>
                <label className="text-sm font-semibold mb-1 block">Pincode</label>
                <input type="text" className="w-full px-3 py-2 border border-border rounded-md" value={newAdm.pincode} onChange={(e) => setNewAdm({...newAdm, pincode: e.target.value})} />
              </div>
            </div>

            <h3 className="font-bold text-sm border-b pb-2 pt-2">Course & Other</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-sm font-semibold mb-1 block">Course Interest</label>
                <Select value={newAdm.courseId} onValueChange={(val) => setNewAdm({...newAdm, courseId: val})}>
                  <SelectTrigger><SelectValue placeholder="Select Course" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">General Inquiry (No specific course)</SelectItem>
                    {courses.map(c => (<SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <label className="text-sm font-semibold mb-1 block">Passport Photo (Optional)</label>
                <div 
                  className="border-2 border-dashed border-border rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 transition-colors"
                  onClick={() => adminFileRef.current?.click()}
                >
                  {adminPhotoPreview ? (
                    <div className="flex items-center gap-3">
                      <img src={adminPhotoPreview} alt="Preview" className="w-16 h-20 object-cover rounded border" />
                      <div className="text-left">
                        <span className="text-xs text-muted-foreground block">{adminPhotoFile?.name}</span>
                        <span className="text-xs text-primary">Click to change</span>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 justify-center text-muted-foreground">
                      <span className="text-sm">Click to upload photo</span>
                    </div>
                  )}
                  <input ref={adminFileRef} type="file" accept="image/*" className="hidden" onChange={handleAdminPhotoChange} />
                </div>
              </div>
              <div className="col-span-2">
                <label className="text-sm font-semibold mb-1 block">Notes</label>
                <Textarea value={newAdm.notes} onChange={(e) => setNewAdm({...newAdm, notes: e.target.value})} placeholder="Any initial notes?" rows={2} />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-border mt-4">
              <Button variant="outline" onClick={() => setAddModalOpen(false)}>Cancel</Button>
              <Button onClick={handleAddAdmission} disabled={isUpdating}>
                {isUpdating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Create Admission
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
