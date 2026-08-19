"use client";

import React, { useState, useEffect } from 'react';
import { Loader2, Plus, Trash2, Settings, HelpCircle, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';

export function ExamsManager({ role }: { role: 'admin' | 'teacher' }) {
  const [exams, setExams] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [manageQuestionsExamId, setManageQuestionsExamId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [editQuestionId, setEditQuestionId] = useState<string | null>(null);
  
  const [submissionsExamId, setSubmissionsExamId] = useState<any>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({ title: '', scheduledDate: '', durationMins: '60', courseId: '' });
  const [questionData, setQuestionData] = useState({ text: '', marks: '1', options: [{text: '', isCorrect: true}, {text: '', isCorrect: false}, {text: '', isCorrect: false}, {text: '', isCorrect: false}] });

  const { toast } = useToast();

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const courseUrl = role === 'teacher' ? '/api/courses?assigned=true' : '/api/courses';
      const [examRes, cRes] = await Promise.all([
        fetch('/api/exams'),
        fetch(courseUrl)
      ]);
      const [examData, cData] = await Promise.all([examRes.json(), cRes.json()]);
      if (Array.isArray(examData)) setExams(examData);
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
      const res = await fetch('/api/exams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        toast({ title: "Exam Created" });
        setModalOpen(false);
        setFormData({ title: '', scheduledDate: '', durationMins: '60', courseId: '' });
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
    if (confirm('Delete this exam?')) {
      const res = await fetch(`/api/exams/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast({ title: 'Deleted' });
        fetchData();
      }
    }
  };

  const openQuestions = async (id: string) => {
    setManageQuestionsExamId(id);
    const res = await fetch(`/api/exams/${id}`);
    if (res.ok) {
      const data = await res.json();
      setQuestions(data.questions || []);
    }
  };

  const openSubmissions = async (exam: any) => {
    setSubmissionsExamId(exam);
    const res = await fetch(`/api/exams/${exam.id}/results`);
    if (res.ok) {
      const data = await res.json();
      setSubmissions(data || []);
    }
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manageQuestionsExamId) return;
    
    // Ensure at least one correct option exists
    if (!questionData.options.some(o => o.isCorrect && o.text.trim() !== '')) {
      toast({ title: 'You must provide at least one valid correct option', variant: 'destructive' });
      return;
    }

    const validOptions = questionData.options.filter(o => o.text.trim() !== '');

    try {
      const method = editQuestionId ? 'PUT' : 'POST';
      const url = editQuestionId 
        ? `/api/exams/${manageQuestionsExamId}/questions/${editQuestionId}` 
        : `/api/exams/${manageQuestionsExamId}/questions`;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...questionData, options: validOptions })
      });
      
      if (res.ok) {
        toast({ title: editQuestionId ? 'Question updated' : 'Question added' });
        setQuestionData({ text: '', marks: '1', options: [{text: '', isCorrect: true}, {text: '', isCorrect: false}, {text: '', isCorrect: false}, {text: '', isCorrect: false}] });
        setEditQuestionId(null);
        openQuestions(manageQuestionsExamId); // refresh
        fetchData(); // refresh count on main list
      }
    } catch (e) {
      toast({ title: 'Error saving question', variant: 'destructive' });
    }
  };

  const handleEditQuestion = (q: any) => {
    setEditQuestionId(q.id);
    setQuestionData({
      text: q.text,
      marks: q.marks.toString(),
      options: q.options
    });
  };

  const handleDeleteQuestion = async (qId: string) => {
    if (!confirm('Are you sure you want to delete this question?')) return;
    try {
      const res = await fetch(`/api/exams/${manageQuestionsExamId}/questions/${qId}`, { method: 'DELETE' });
      if (res.ok) {
        toast({ title: 'Question deleted' });
        openQuestions(manageQuestionsExamId!);
        fetchData();
      }
    } catch (e) {
      toast({ title: 'Error deleting question', variant: 'destructive' });
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      const res = await fetch(`/api/exams/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        toast({ title: 'Exam status updated' });
        fetchData();
      } else {
        toast({ title: 'Failed to update status', variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-heading font-bold text-foreground">Manage Exams</h1>
        <Button onClick={() => setModalOpen(true)}><Plus className="w-4 h-4 mr-2" /> New Exam</Button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
        {isLoading ? (
           <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : exams.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">No exams found.</div>
        ) : (
          <table className="w-full">
            <thead className="bg-muted/50 border-b">
              <tr>
                <th className="text-left p-4 font-semibold text-sm">Title</th>
                <th className="text-left p-4 font-semibold text-sm">Course</th>
                <th className="text-left p-4 font-semibold text-sm">Date</th>
                <th className="text-left p-4 font-semibold text-sm">Status</th>
                <th className="text-center p-4 font-semibold text-sm">Questions</th>
                <th className="text-center p-4 font-semibold text-sm">Submissions</th>
                <th className="text-right p-4 font-semibold text-sm">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {exams.map(e => (
                <tr key={e.id} className="hover:bg-muted/50">
                  <td className="p-4 font-semibold">{e.title}</td>
                  <td className="p-4 text-sm">{e.course?.name}</td>
                  <td className="p-4 text-sm">{new Date(e.scheduledDate).toLocaleString()}</td>
                  <td className="p-4">
                    <select
                      className="border border-input rounded-md px-2 py-1 text-sm bg-background"
                      value={e.status || 'upcoming'}
                      onChange={(ev) => handleUpdateStatus(e.id, ev.target.value)}
                    >
                      <option value="upcoming">Upcoming</option>
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                      <option value="results_declared">Results Declared</option>
                    </select>
                  </td>
                  <td className="p-4 text-center">
                    <Button variant="outline" size="sm" onClick={() => openQuestions(e.id)}>
                      <HelpCircle className="w-4 h-4 mr-1" /> {e._count?.questions || 0}
                    </Button>
                  </td>
                  <td className="p-4 text-center">
                    <Button variant="outline" size="sm" onClick={() => openSubmissions(e)}>
                      {e._count?.results || 0} View
                    </Button>
                  </td>
                  <td className="p-4 text-right">
                    <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDelete(e.id)}>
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
          <DialogHeader><DialogTitle>New Exam</DialogTitle></DialogHeader>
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
              <label className="text-sm font-medium">Scheduled Date</label>
              <Input type="datetime-local" required value={formData.scheduledDate} onChange={e => setFormData({...formData, scheduledDate: e.target.value})} />
            </div>
            <div>
              <label className="text-sm font-medium">Duration (minutes)</label>
              <Input type="number" required value={formData.durationMins} onChange={e => setFormData({...formData, durationMins: e.target.value})} />
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isSubmitting}>{isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Manage Questions Modal */}
      <Dialog open={!!manageQuestionsExamId} onOpenChange={(val) => !val && setManageQuestionsExamId(null)}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Manage Questions</DialogTitle></DialogHeader>
          
          <div className="border-b pb-6 mb-6">
            <h4 className="font-semibold mb-4 text-sm text-gray-500">
              {editQuestionId ? 'Edit Question' : 'Add New Question (MCQ)'}
            </h4>
            <form onSubmit={handleSaveQuestion} className="space-y-4 bg-gray-50 p-4 rounded-lg border">
              <div>
                <Input placeholder="Question Text..." required value={questionData.text} onChange={e => setQuestionData({...questionData, text: e.target.value})} />
              </div>
              <div className="space-y-2">
                {questionData.options.map((opt, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <input 
                      type="radio" 
                      name="correctOption" 
                      checked={opt.isCorrect} 
                      onChange={() => {
                        const newOpts = [...questionData.options].map((o, i) => ({...o, isCorrect: i === idx}));
                        setQuestionData({...questionData, options: newOpts});
                      }}
                    />
                    <Input 
                      placeholder={`Option ${idx+1}`} 
                      value={opt.text} 
                      onChange={e => {
                        const newOpts = [...questionData.options];
                        newOpts[idx].text = e.target.value;
                        setQuestionData({...questionData, options: newOpts});
                      }} 
                      required={idx < 2} // require at least 2 options
                    />
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center">
                <div className="w-24">
                  <Input type="number" placeholder="Marks" required value={questionData.marks} onChange={e => setQuestionData({...questionData, marks: e.target.value})} />
                </div>
                <div className="flex gap-2">
                  {editQuestionId && (
                    <Button type="button" variant="outline" onClick={() => {
                      setEditQuestionId(null);
                      setQuestionData({ text: '', marks: '1', options: [{text: '', isCorrect: true}, {text: '', isCorrect: false}, {text: '', isCorrect: false}, {text: '', isCorrect: false}] });
                    }}>
                      Cancel
                    </Button>
                  )}
                  <Button type="submit">{editQuestionId ? 'Update Question' : 'Add Question'}</Button>
                </div>
              </div>
            </form>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold text-sm text-gray-500">Existing Questions</h4>
            {questions.length === 0 ? (
              <div className="text-center text-gray-500 py-4">No questions added yet.</div>
            ) : (
              questions.map((q, i) => (
                <div key={q.id} className="border rounded-lg p-4 bg-white shadow-sm relative group">
                  <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="outline" size="sm" onClick={() => handleEditQuestion(q)}>Edit</Button>
                    <Button variant="ghost" size="sm" className="text-red-500" onClick={() => handleDeleteQuestion(q.id)}>Delete</Button>
                  </div>
                  <div className="font-bold flex gap-2 pr-24"><span>{i+1}.</span> <span>{q.text}</span> <span className="text-sm text-gray-400">({q.marks} marks)</span></div>
                  <div className="mt-2 space-y-1 ml-6 text-sm">
                    {q.options.map((o: any, idx: number) => (
                      <div key={idx} className={`flex items-center gap-2 ${o.isCorrect ? 'text-green-600 font-bold' : 'text-gray-600'}`}>
                        {o.isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <div className="w-4 h-4 rounded-full border border-gray-300" />}
                        {o.text}
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>

        </DialogContent>
      </Dialog>

      {/* Submissions Modal */}
      <Dialog open={!!submissionsExamId} onOpenChange={(val) => !val && setSubmissionsExamId(null)}>
        <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Submissions for {submissionsExamId?.title}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 pt-4">
            {submissions.length === 0 ? (
              <div className="text-center text-gray-500 py-8 border rounded-lg bg-gray-50">No submissions yet.</div>
            ) : (
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="text-left p-3">Student Name</th>
                      <th className="text-left p-3">Email</th>
                      <th className="text-center p-3">Score</th>
                      <th className="text-right p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y bg-white">
                    {submissions.map(sub => (
                      <tr key={sub.id}>
                        <td className="p-3 font-medium">{sub.user?.name || 'Unknown'}</td>
                        <td className="p-3 text-gray-500">{sub.user?.email || 'N/A'}</td>
                        <td className="p-3 text-center font-bold">
                          {sub.score}/{sub.totalMarks} ({Math.round((sub.score/sub.totalMarks)*100)}%)
                        </td>
                        <td className="p-3 text-right">
                          <Button size="sm" variant="ghost" onClick={() => window.open(`/admin/exams/${submissionsExamId.id}/results/${sub.id}`, '_blank')}>
                            View Paper
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
