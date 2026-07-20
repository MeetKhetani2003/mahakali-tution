'use client';

import React, { useState, useEffect } from 'react';
import { Loader2, Plus, Trash2, Printer } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function AdminMarksheets() {
  const [marksheets, setMarksheets] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const [newSheet, setNewSheet] = useState({
    studentName: '',
    courseId: '',
    rollNumber: '',
    serialNo: '',
    registrationNo: '',
    duration: '3 Months',
    startDate: '',
    endDate: '',
    issueDate: '',
    studentPhotoId: '',
    subjectsCovered: 'Basics Of Computer, Window, Ms Office, Trouble Shooting, Internet, Typing',
    subjects: [
      { description: 'Theory', totalMarks: 50, obtainedMarks: 0 },
      { description: 'Practical', totalMarks: 50, obtainedMarks: 0 }
    ]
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
        setNewSheet(prev => ({ ...prev, studentPhotoId: data.id }));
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
      const [markRes, courseRes] = await Promise.all([
        fetch('/api/admin/marksheets'),
        fetch('/api/courses')
      ]);
      
      if (markRes.ok) setMarksheets(await markRes.json());
      if (courseRes.ok) setCourses(await courseRes.json());
    } catch (e) {
      toast({ title: 'Error loading data', variant: 'destructive' });
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddSubject = () => {
    setNewSheet({
      ...newSheet,
      subjects: [...newSheet.subjects, { description: '', totalMarks: 100, obtainedMarks: 0 }]
    });
  };

  const handleRemoveSubject = (idx: number) => {
    const subs = [...newSheet.subjects];
    subs.splice(idx, 1);
    setNewSheet({ ...newSheet, subjects: subs });
  };

  const handleSubjectChange = (idx: number, field: string, value: any) => {
    const subs: any = [...newSheet.subjects];
    subs[idx][field] = value;
    setNewSheet({ ...newSheet, subjects: subs });
  };

  const handleSaveMarksheet = async () => {
    if (!newSheet.studentName || !newSheet.courseId || !newSheet.serialNo || !newSheet.registrationNo) {
      toast({ title: "Validation Error", description: "Student Name, Course, Serial No, and Registration No are required.", variant: "destructive" });
      return;
    }
    
    // Validate subjects
    for (const sub of newSheet.subjects) {
      if (!sub.description) {
        toast({ title: "Validation Error", description: "All subjects must have a description.", variant: "destructive" });
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admin/marksheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSheet)
      });
      
      if (res.ok) {
        toast({ title: "Marksheet Created Successfully" });
        setModalOpen(false);
        setNewSheet({ 
          studentName: '', courseId: '', rollNumber: '', serialNo: '', registrationNo: '', 
          duration: '3 Months', startDate: '', endDate: '', issueDate: '', studentPhotoId: '',
          subjectsCovered: 'Basics Of Computer, Window, Ms Office, Trouble Shooting, Internet, Typing',
          subjects: [
            { description: 'Theory', totalMarks: 50, obtainedMarks: 0 },
            { description: 'Practical', totalMarks: 50, obtainedMarks: 0 }
          ] 
        });
        fetchData();
      } else {
        const err = await res.json();
        toast({ title: "Failed to create", description: err.error, variant: "destructive" });
      }
    } catch (e) {
      toast({ title: "Error", variant: "destructive" });
    }
    setIsSubmitting(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-heading font-bold text-foreground">Marksheets</h1>
        <Button onClick={() => setModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" /> Create Marksheet
        </Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : marksheets.length === 0 ? (
          <div className="text-center p-12 text-muted-foreground border-2 border-dashed rounded-lg m-6">
            No marksheets created yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted text-muted-foreground uppercase text-xs">
                <tr>
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">Course</th>
                  <th className="px-6 py-4">Roll No</th>
                  <th className="px-6 py-4">Total</th>
                  <th className="px-6 py-4">Obtained</th>
                  <th className="px-6 py-4">Grade</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {marksheets.map(m => (
                  <tr key={m.id} className="hover:bg-muted/50">
                    <td className="px-6 py-4 font-medium">{m.studentName || m.user?.name}</td>
                    <td className="px-6 py-4">{m.course?.shortName || m.course?.name}</td>
                    <td className="px-6 py-4">{m.rollNumber}</td>
                    <td className="px-6 py-4">{m.totalMarks}</td>
                    <td className="px-6 py-4 font-semibold">{m.obtainedMarks}</td>
                    <td className="px-6 py-4 font-bold text-primary">{m.grade}</td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/admin/marksheets/${m.id}/print`} target="_blank">
                          <Printer className="w-4 h-4 mr-1" /> View / PDF
                        </Link>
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
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create New Marksheet</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold mb-1 block">Student Full Name *</label>
                <input 
                  type="text" 
                  className="w-full px-3 py-2 border border-border rounded-md"
                  value={newSheet.studentName}
                  onChange={(e) => setNewSheet({...newSheet, studentName: e.target.value})}
                  placeholder="e.g. Parmar Chiragkumar Ashokbhai"
                />
              </div>
              
              <div>
                <label className="text-sm font-semibold mb-1 block">Select Course *</label>
                <Select value={newSheet.courseId} onValueChange={(val) => setNewSheet({...newSheet, courseId: val})}>
                  <SelectTrigger><SelectValue placeholder="Search Course..." /></SelectTrigger>
                  <SelectContent>
                    {courses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold mb-1 block">Serial No *</label>
                <input 
                  type="text" 
                  className="w-full px-3 py-2 border border-border rounded-md"
                  value={newSheet.serialNo}
                  onChange={(e) => setNewSheet({...newSheet, serialNo: e.target.value})}
                />
              </div>
              <div>
                <label className="text-sm font-semibold mb-1 block">Registration No *</label>
                <input 
                  type="text" 
                  className="w-full px-3 py-2 border border-border rounded-md"
                  value={newSheet.registrationNo}
                  onChange={(e) => setNewSheet({...newSheet, registrationNo: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold mb-1 block">Course Duration</label>
                <input 
                  type="text" 
                  className="w-full px-3 py-2 border border-border rounded-md"
                  value={newSheet.duration}
                  onChange={(e) => setNewSheet({...newSheet, duration: e.target.value})}
                />
              </div>
              <div>
                <label className="text-sm font-semibold mb-1 block">Date Of Issue</label>
                <input 
                  type="date" 
                  className="w-full px-3 py-2 border border-border rounded-md"
                  value={newSheet.issueDate}
                  onChange={(e) => setNewSheet({...newSheet, issueDate: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold mb-1 block">Course Start Date</label>
                <input 
                  type="date" 
                  className="w-full px-3 py-2 border border-border rounded-md"
                  value={newSheet.startDate}
                  onChange={(e) => setNewSheet({...newSheet, startDate: e.target.value})}
                />
              </div>
              <div>
                <label className="text-sm font-semibold mb-1 block">Course End Date</label>
                <input 
                  type="date" 
                  className="w-full px-3 py-2 border border-border rounded-md"
                  value={newSheet.endDate}
                  onChange={(e) => setNewSheet({...newSheet, endDate: e.target.value})}
                />
              </div>
            </div>

            <div className="border border-border p-3 rounded-md bg-muted/20">
              <label className="text-sm font-semibold mb-1 block">Student Photo (GridFS)</label>
              <div className="flex items-center gap-4">
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                />
                {uploadingImage && <Loader2 className="w-4 h-4 animate-spin text-primary" />}
                {newSheet.studentPhotoId && <span className="text-xs text-green-600 font-semibold">✓ Photo Uploaded</span>}
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold mb-1 block">Subjects Covered (Comma separated)</label>
              <textarea 
                className="w-full px-3 py-2 border border-border rounded-md text-sm"
                rows={3}
                value={newSheet.subjectsCovered}
                onChange={(e) => setNewSheet({...newSheet, subjectsCovered: e.target.value})}
              />
            </div>

            <div className="border-t border-border pt-4 mt-2">
              <h3 className="font-semibold text-lg mb-3">Marks (Out of 50 each)</h3>
              <div className="space-y-3">
                {newSheet.subjects.map((sub, idx) => (
                  <div key={idx} className="flex items-center gap-3 bg-muted/30 p-3 rounded-lg border border-border">
                    <div className="flex-1 font-semibold text-sm">
                      {sub.description}
                    </div>
                    <div className="w-24">
                      <label className="text-xs text-muted-foreground mb-1 block">Total</label>
                      <input 
                        type="number" 
                        disabled
                        className="w-full px-2 py-1.5 border border-border rounded text-sm bg-gray-100"
                        value={sub.totalMarks}
                      />
                    </div>
                    <div className="w-24">
                      <label className="text-xs text-muted-foreground mb-1 block">Obtained</label>
                      <input 
                        type="number" 
                        className="w-full px-2 py-1.5 border border-border rounded text-sm"
                        value={sub.obtainedMarks}
                        onChange={(e) => handleSubjectChange(idx, 'obtainedMarks', Number(e.target.value))}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-border mt-4">
              <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button onClick={handleSaveMarksheet} disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Save Marksheet
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
