"use client";

import React, { useState, useEffect } from 'react';
import { Loader2, Plus, Trash2, Edit, Check, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

export function AssignmentsManager({ role }: { role: 'admin' | 'teacher' }) {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [submissionsModal, setSubmissionsModal] = useState<string | null>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [gradeData, setGradeData] = useState<{ [key: string]: { grade: string, feedback: string } }>({});

  const [formData, setFormData] = useState({ title: '', description: '', dueDate: '', courseId: '' });
  const { toast } = useToast();

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const courseUrl = role === 'teacher' ? '/api/courses?assigned=true' : '/api/courses';
      const [assRes, cRes] = await Promise.all([
        fetch('/api/assignments'),
        fetch(courseUrl)
      ]);
      const [assData, cData] = await Promise.all([assRes.json(), cRes.json()]);
      if (Array.isArray(assData)) setAssignments(assData);
      if (Array.isArray(cData)) setCourses(cData);
    } catch (err) {
      console.error(err);
    }
    setIsLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        toast({ title: "Assignment Created" });
        setModalOpen(false);
        setFormData({ title: '', description: '', dueDate: '', courseId: '' });
        fetchData();
      } else {
        toast({ title: "Failed to create", variant: "destructive" });
      }
    } catch (err) {
      toast({ title: "Error", variant: "destructive" });
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this assignment?')) {
      const res = await fetch(`/api/assignments/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast({ title: 'Deleted' });
        fetchData();
      }
    }
  };

  const viewSubmissions = async (id: string) => {
    setSubmissionsModal(id);
    const res = await fetch(`/api/assignments/${id}/submissions`);
    if (res.ok) {
      const data = await res.json();
      setSubmissions(data);
      
      // Pre-fill grade data
      const gd: any = {};
      data.forEach((sub: any) => {
        gd[sub.id] = { grade: sub.grade?.toString() || '', feedback: sub.feedback || '' };
      });
      setGradeData(gd);
    }
  };

  const saveGrade = async (submissionId: string) => {
    const data = gradeData[submissionId];
    if (!data.grade) return;
    
    try {
      const res = await fetch(`/api/assignments/grade`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId, grade: data.grade, feedback: data.feedback })
      });
      if (res.ok) {
        toast({ title: 'Grade saved' });
      }
    } catch (e) {
      toast({ title: 'Error saving grade', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-heading font-bold text-foreground">Manage Assignments</h1>
        <Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4 mr-2" /> New Assignment</Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
        {isLoading ? (
           <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : assignments.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">No assignments found.</div>
        ) : (
          <table className="w-full">
            <thead className="bg-muted/50 border-b">
              <tr>
                <th className="text-left p-4 font-semibold text-sm">Title</th>
                <th className="text-left p-4 font-semibold text-sm">Course</th>
                <th className="text-left p-4 font-semibold text-sm">Due Date</th>
                <th className="text-center p-4 font-semibold text-sm">Submissions</th>
                <th className="text-right p-4 font-semibold text-sm">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {assignments.map(a => (
                <tr key={a.id} className="hover:bg-muted/50">
                  <td className="p-4 font-semibold">{a.title}</td>
                  <td className="p-4 text-sm">{a.course?.name}</td>
                  <td className="p-4 text-sm">{new Date(a.dueDate).toLocaleDateString()}</td>
                  <td className="p-4 text-center">
                    <Button variant="outline" size="sm" onClick={() => viewSubmissions(a.id)}>
                      View ({a._count?.submissions || 0})
                    </Button>
                  </td>
                  <td className="p-4 text-right">
                    <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDelete(a.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>New Assignment</DialogTitle></DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4 pt-4">
            <div>
              <label className="text-sm font-medium">Title</label>
              <Input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
            </div>
            <div>
              <label className="text-sm font-medium">Course</label>
              <select required className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={formData.courseId} onChange={e => setFormData({...formData, courseId: e.target.value})}>
                <option value="">Select a course...</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} rows={4} />
            </div>
            <div>
              <label className="text-sm font-medium">Due Date</label>
              <Input type="date" required value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} />
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>{isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Submissions Modal */}
      <Dialog open={!!submissionsModal} onOpenChange={(val) => !val && setSubmissionsModal(null)}>
        <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Student Submissions</DialogTitle></DialogHeader>
          <div className="space-y-4 pt-4">
            {submissions.length === 0 ? (
              <div className="text-center text-gray-500 py-8">No submissions yet.</div>
            ) : (
              submissions.map(sub => (
                <div key={sub.id} className="border rounded-lg p-4 bg-gray-50">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="font-bold">{sub.user?.name || sub.user?.email}</div>
                      <div className="text-xs text-gray-500">Submitted: {new Date(sub.submittedAt).toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="bg-white p-3 rounded border text-sm mb-4">
                    {sub.content?.startsWith('http') ? (
                      <a href={sub.content} target="_blank" className="text-blue-500 hover:underline">View Submission Link</a>
                    ) : (
                      sub.content
                    )}
                  </div>
                  <div className="flex gap-4 items-start">
                    <div className="w-24">
                      <label className="text-xs font-bold text-gray-500">Grade / 100</label>
                      <Input type="number" value={gradeData[sub.id]?.grade || ''} onChange={e => setGradeData({...gradeData, [sub.id]: {...gradeData[sub.id], grade: e.target.value}})} />
                    </div>
                    <div className="flex-1">
                      <label className="text-xs font-bold text-gray-500">Feedback</label>
                      <Input value={gradeData[sub.id]?.feedback || ''} onChange={e => setGradeData({...gradeData, [sub.id]: {...gradeData[sub.id], feedback: e.target.value}})} placeholder="Optional feedback..." />
                    </div>
                    <div className="pt-5">
                      <Button onClick={() => saveGrade(sub.id)}>Save</Button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
