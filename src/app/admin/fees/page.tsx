'use client';

import React, { useState, useEffect } from 'react';
import { Loader2, Plus, Search } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

export default function AdminFees() {
  const [fees, setFees] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [students, setStudents] = useState<any[]>([]);
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  
  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const [newFee, setNewFee] = useState({
    amount: '',
    paymentMethod: 'cash',
    receiptNumber: '',
    notes: '',
    courseId: '',
    studentType: 'user', // 'user' or 'admission'
    targetId: '' // userId or admissionId
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [feesRes, usersRes, admRes, coursesRes] = await Promise.all([
        fetch('/api/admin/fees'),
        fetch('/api/admin/students'),
        fetch('/api/admin/admissions'),
        fetch('/api/courses')
      ]);
      
      if (feesRes.ok) setFees(await feesRes.json());
      if (usersRes.ok) {
        const uData = await usersRes.json();
        setStudents(uData.students || uData || []);
      }
      if (admRes.ok) setAdmissions(await admRes.json());
      if (coursesRes.ok) setCourses(await coursesRes.json());
    } catch (e) {
      console.error(e);
      toast({ title: 'Error loading data', variant: 'destructive' });
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddFee = async () => {
    if (!newFee.amount || !newFee.courseId || !newFee.targetId) {
      toast({ title: "Validation Error", description: "Amount, Course, and Student are required.", variant: "destructive" });
      return;
    }
    
    setIsSubmitting(true);
    try {
      const payload: any = {
        amount: parseFloat(newFee.amount),
        paymentMethod: newFee.paymentMethod,
        receiptNumber: newFee.receiptNumber,
        notes: newFee.notes,
        courseId: newFee.courseId,
      };

      if (newFee.targetId.startsWith('user-')) {
        payload.userId = newFee.targetId.replace('user-', '');
      } else if (newFee.targetId.startsWith('adm-')) {
        payload.admissionId = newFee.targetId.replace('adm-', '');
      } else {
        if (newFee.studentType === 'user') payload.userId = newFee.targetId;
        else payload.admissionId = newFee.targetId;
      }
      
      const res = await fetch('/api/admin/fees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        toast({ title: "Payment Recorded Successfully" });
        setModalOpen(false);
        setNewFee({ amount: '', paymentMethod: 'cash', receiptNumber: '', notes: '', courseId: '', studentType: 'user', targetId: '' });
        fetchData(); // Refresh list
      } else {
        const err = await res.json();
        toast({ title: "Failed to record payment", description: err.error, variant: "destructive" });
      }
    } catch (e) {
      toast({ title: "Error", variant: "destructive" });
    }
    setIsSubmitting(false);
  };

  const filteredFees = fees.filter(fee => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    const studentName = (fee.user?.name || fee.admission?.name || '').toLowerCase();
    const courseName = (fee.course?.name || fee.course?.shortName || '').toLowerCase();
    const receipt = (fee.receiptNumber || '').toLowerCase();
    const method = (fee.paymentMethod || '').toLowerCase();
    
    return studentName.includes(term) || 
           courseName.includes(term) || 
           receipt.includes(term) ||
           method.includes(term);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-heading font-bold text-foreground">Fees Management</h1>
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search fees..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-border rounded-md w-full sm:w-64 text-sm"
            />
          </div>
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="w-4 h-4 mr-2" /> Record Payment
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : fees.length === 0 ? (
          <div className="text-center p-12 text-muted-foreground border-2 border-dashed rounded-lg m-6">
            No payments recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted text-muted-foreground uppercase text-xs">
                <tr>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">Course</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Method</th>
                  <th className="px-6 py-4">Receipt #</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredFees.map(fee => (
                  <tr key={fee.id} className="hover:bg-muted/50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      {new Date(fee.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 font-medium">
                      {fee.user?.name || fee.admission?.name || 'Unknown'}
                      <div className="text-xs text-muted-foreground font-normal">
                        {fee.user ? 'Enrolled Student' : 'Admission Inquiry'}
                      </div>
                    </td>
                    <td className="px-6 py-4">{fee.course?.shortName || fee.course?.name}</td>
                    <td className="px-6 py-4 font-bold text-green-600">₹{fee.amount}</td>
                    <td className="px-6 py-4 capitalize">{fee.paymentMethod.replace('_', ' ')}</td>
                    <td className="px-6 py-4 font-mono text-xs">{fee.receiptNumber || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Record New Fee Payment</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold mb-1 block">Student Type</label>
                <Select value={newFee.studentType} onValueChange={(val) => setNewFee({...newFee, studentType: val, targetId: ''})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">Enrolled Student</SelectItem>
                    <SelectItem value="admission">Admission / Inquiry</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="text-sm font-semibold mb-1 block">Select Student *</label>
                <Select value={newFee.targetId} onValueChange={(val) => setNewFee({...newFee, targetId: val})}>
                  <SelectTrigger><SelectValue placeholder="Search..." /></SelectTrigger>
                  <SelectContent>
                    {newFee.studentType === 'user' 
                      ? [
                          ...students.map(s => <SelectItem key={`user-${s.id || s._id}`} value={`user-${s.id || s._id}`}>{s.name} (Student ID)</SelectItem>),
                          ...admissions.filter(a => a.status === 'enrolled').map(a => <SelectItem key={`adm-${a.id || a._id}`} value={`adm-${a.id || a._id}`}>{a.name} ({a.phone})</SelectItem>)
                        ]
                      : admissions.filter(a => a.status !== 'enrolled').map(a => <SelectItem key={`adm-${a.id || a._id}`} value={`adm-${a.id || a._id}`}>{a.name} ({a.phone})</SelectItem>)
                    }
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <label className="text-sm font-semibold mb-1 block">Course *</label>
              <Select value={newFee.courseId} onValueChange={(val) => setNewFee({...newFee, courseId: val})}>
                <SelectTrigger><SelectValue placeholder="Select Course" /></SelectTrigger>
                <SelectContent>
                  {courses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold mb-1 block">Amount (₹) *</label>
                <input 
                  type="number" 
                  min="0"
                  className="w-full px-3 py-2 border border-border rounded-md"
                  value={newFee.amount}
                  onChange={(e) => setNewFee({...newFee, amount: e.target.value})}
                  placeholder="e.g. 5000"
                />
              </div>
              
              <div>
                <label className="text-sm font-semibold mb-1 block">Payment Method</label>
                <Select value={newFee.paymentMethod} onValueChange={(val) => setNewFee({...newFee, paymentMethod: val})}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">Cash</SelectItem>
                    <SelectItem value="upi">UPI / Online</SelectItem>
                    <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    <SelectItem value="cheque">Cheque</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold mb-1 block">Receipt Number (Optional)</label>
              <input 
                type="text" 
                className="w-full px-3 py-2 border border-border rounded-md"
                value={newFee.receiptNumber}
                onChange={(e) => setNewFee({...newFee, receiptNumber: e.target.value})}
                placeholder="Enter receipt # if providing manual receipt"
              />
            </div>
            
            <div>
              <label className="text-sm font-semibold mb-1 block">Notes</label>
              <Textarea 
                value={newFee.notes} 
                onChange={(e) => setNewFee({...newFee, notes: e.target.value})}
                placeholder="Any remarks regarding this payment?"
                rows={2}
              />
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-border mt-4">
              <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button onClick={handleAddFee} disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Save Payment
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
