"use client";

import React, { useState, useEffect } from 'react';
import { Loader2, FileText, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';

export default function StudentAssignments() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeAssignment, setActiveAssignment] = useState<any>(null);
  const [submissionContent, setSubmissionContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const fetchAssignments = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/assignments');
      if (res.ok) {
        const data = await res.json();
        setAssignments(data);
      }
    } catch (e) {
      console.error(e);
    }
    setIsLoading(false);
  };

  useEffect(() => { fetchAssignments(); }, []);

  const handleSubmit = async () => {
    if (!submissionContent.trim()) {
      toast({ title: 'Please provide submission content', variant: 'destructive' });
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/assignments/${activeAssignment.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: submissionContent })
      });
      if (res.ok) {
        toast({ title: 'Submitted successfully!' });
        setActiveAssignment(null);
        setSubmissionContent('');
        fetchAssignments();
      } else {
        toast({ title: 'Failed to submit', variant: 'destructive' });
      }
    } catch (e) {
      toast({ title: 'Error', variant: 'destructive' });
    }
    setIsSubmitting(false);
  };

  if (activeAssignment) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 bg-white p-8 rounded-xl shadow-sm border">
        <div>
          <button onClick={() => setActiveAssignment(null)} className="text-blue-600 text-sm hover:underline mb-4">&larr; Back to Assignments</button>
          <h2 className="text-2xl font-bold">{activeAssignment.title}</h2>
          <p className="text-gray-500 text-sm">Course: {activeAssignment.course?.name} | Due: {new Date(activeAssignment.dueDate).toLocaleDateString()}</p>
        </div>
        
        <div className="bg-gray-50 p-4 rounded-lg border">
          <h3 className="font-semibold mb-2">Instructions:</h3>
          <p className="whitespace-pre-wrap text-sm">{activeAssignment.description}</p>
        </div>

        <div className="space-y-4 pt-6 border-t">
          <h3 className="font-semibold">Your Submission</h3>
          <p className="text-sm text-gray-500">Provide a link (e.g. Google Drive, GitHub) or type your answer below:</p>
          <Textarea 
            rows={6} 
            value={submissionContent} 
            onChange={e => setSubmissionContent(e.target.value)} 
            placeholder="Paste your link or answer here..."
          />
          <Button onClick={handleSubmit} disabled={isSubmitting} className="w-full">
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <FileText className="w-4 h-4 mr-2" />}
            Submit Assignment
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">My Assignments</h1>
        <p className="text-muted-foreground mt-1">View and submit your pending coursework.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full py-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : assignments.length === 0 ? (
          <div className="col-span-full text-center text-muted-foreground py-12 bg-white rounded-xl border">No assignments found for your enrolled courses.</div>
        ) : (
          assignments.map(a => (
            <div key={a.id} className="bg-white rounded-xl shadow-sm border border-border p-6 flex flex-col">
              <div className="flex-1">
                <div className="text-xs font-bold text-blue-600 mb-2">{a.course?.name}</div>
                <h3 className="font-bold text-lg mb-1">{a.title}</h3>
                <p className="text-sm text-gray-500 line-clamp-2">{a.description}</p>
              </div>
              <div className="mt-6 pt-4 border-t flex justify-between items-center">
                <span className="text-xs text-gray-500 font-semibold">Due: {new Date(a.dueDate).toLocaleDateString()}</span>
                <Button onClick={() => setActiveAssignment(a)}>Open</Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
