"use client";

import React, { useState, useEffect } from 'react';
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
              <div className="bg-muted p-4 rounded-lg space-y-2 text-sm">
                <div className="grid grid-cols-3 gap-2">
                  <div className="font-semibold text-muted-foreground">Name:</div>
                  <div className="col-span-2 font-medium">{selectedAdm.name}</div>
                  
                  <div className="font-semibold text-muted-foreground">Course:</div>
                  <div className="col-span-2">{selectedAdm.course?.name || 'General Inquiry'}</div>
                  
                  <div className="font-semibold text-muted-foreground">Email:</div>
                  <div className="col-span-2">{selectedAdm.email || 'N/A'}</div>
                  
                  <div className="font-semibold text-muted-foreground">Phone:</div>
                  <div className="col-span-2">{selectedAdm.phone}</div>
                </div>
                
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
    </div>
  );
}
