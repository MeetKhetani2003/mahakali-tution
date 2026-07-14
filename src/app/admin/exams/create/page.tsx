"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Plus, Trash2, ArrowLeft, Save, BellRing } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function CreateExam() {
  const router = useRouter();
  const { toast } = useToast();
  
  const [courses, setCourses] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form State
  const [courseId, setCourseId] = useState('');
  const [title, setTitle] = useState('');
  const [scheduledDate, setScheduledDate] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [durationMins, setDurationMins] = useState(60);
  
  const [questions, setQuestions] = useState([{
    text: '',
    marks: 1,
    options: [
      { text: '', isCorrect: true },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false }
    ]
  }]);

  useEffect(() => {
    fetch('/api/courses').then(res => res.json()).then(data => {
      if (Array.isArray(data)) setCourses(data);
    });
  }, []);

  const addQuestion = () => {
    setQuestions([...questions, {
      text: '',
      marks: 1,
      options: [
        { text: '', isCorrect: true },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false },
        { text: '', isCorrect: false }
      ]
    }]);
  };

  const updateQuestion = (qIndex: number, field: string, value: any) => {
    const updated = [...questions];
    (updated[qIndex] as any)[field] = value;
    setQuestions(updated);
  };

  const updateOption = (qIndex: number, oIndex: number, value: string) => {
    const updated = [...questions];
    updated[qIndex].options[oIndex].text = value;
    setQuestions(updated);
  };

  const setCorrectOption = (qIndex: number, correctOIndex: number) => {
    const updated = [...questions];
    updated[qIndex].options.forEach((opt, idx) => {
      opt.isCorrect = (idx === correctOIndex);
    });
    setQuestions(updated);
  };

  const removeQuestion = (qIndex: number) => {
    if (questions.length === 1) return;
    setQuestions(questions.filter((_, idx) => idx !== qIndex));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId || !title || !scheduledDate || !scheduledTime) {
      toast({ title: 'Please fill all basic details', variant: 'destructive' });
      return;
    }

    // Validate Questions
    for (let i = 0; i < questions.length; i++) {
      if (!questions[i].text) {
        toast({ title: `Question ${i + 1} is empty`, variant: 'destructive' });
        return;
      }
      for (let j = 0; j < 4; j++) {
        if (!questions[i].options[j].text) {
          toast({ title: `Option ${j + 1} for Question ${i + 1} is empty`, variant: 'destructive' });
          return;
        }
      }
    }

    setIsSubmitting(true);
    
    // Combine date and time
    const dateTimeString = `${scheduledDate}T${scheduledTime}:00`;

    try {
      const res = await fetch('/api/exams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          courseId,
          scheduledDate: dateTimeString,
          durationMins,
          questions
        })
      });

      if (res.ok) {
        const createdExam = await res.json();
        toast({ title: 'Exam created successfully!' });
        
        // Trigger Email Notification prompt natively
        if (confirm("Exam created! Do you want to send an email notification to all enrolled students now?")) {
          toast({ title: 'Sending emails in background...' });
          await fetch('/api/exams/notify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ examId: createdExam.id })
          });
          toast({ title: 'Emails sent successfully!' });
        }
        
        router.push('/admin/exams');
      } else {
        toast({ title: 'Failed to create exam', variant: 'destructive' });
      }
    } catch (error) {
      toast({ title: 'An error occurred', variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-20">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/exams">
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="text-3xl font-heading font-bold text-foreground">Create New Exam</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Details */}
        <div className="bg-white rounded-xl shadow-sm border border-border p-6 space-y-6">
          <h2 className="text-xl font-bold border-b pb-4 mb-4">Exam Settings</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Select Course</label>
              <select 
                required
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={courseId}
                onChange={e => setCourseId(e.target.value)}
              >
                <option value="">-- Choose a course --</option>
                {courses.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Exam Title</label>
              <Input required value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Mid-Term Examination" />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Scheduled Date</label>
              <Input required type="date" value={scheduledDate} onChange={e => setScheduledDate(e.target.value)} />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Scheduled Time</label>
              <Input required type="time" value={scheduledTime} onChange={e => setScheduledTime(e.target.value)} />
            </div>
            
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium">Duration (Minutes)</label>
              <Input required type="number" min={1} value={durationMins} onChange={e => setDurationMins(parseInt(e.target.value))} />
            </div>
          </div>
        </div>

        {/* Questions Builder */}
        <div className="bg-white rounded-xl shadow-sm border border-border p-6 space-y-6">
          <div className="flex justify-between items-center border-b pb-4 mb-4">
            <h2 className="text-xl font-bold">Questions</h2>
            <Button type="button" onClick={addQuestion} variant="outline" size="sm">
              <Plus className="w-4 h-4 mr-2" /> Add Question
            </Button>
          </div>
          
          <div className="space-y-8">
            {questions.map((q, qIndex) => (
              <div key={qIndex} className="p-5 border border-border rounded-xl bg-muted/20 relative">
                <div className="absolute top-4 right-4">
                  <Button 
                    type="button" 
                    variant="ghost" 
                    size="icon" 
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 h-8 w-8"
                    onClick={() => removeQuestion(qIndex)}
                    disabled={questions.length === 1}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
                
                <div className="mb-4 pr-12">
                  <label className="text-sm font-medium flex gap-2 items-center mb-2">
                    <span className="bg-primary text-primary-foreground w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold">
                      {qIndex + 1}
                    </span>
                    Question Text
                  </label>
                  <Input required value={q.text} onChange={e => updateQuestion(qIndex, 'text', e.target.value)} placeholder="Enter your question here..." className="font-medium" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-8">
                  {q.options.map((opt, oIndex) => (
                    <div key={oIndex} className={`flex items-center gap-3 p-3 rounded-lg border ${opt.isCorrect ? "border-green-500 bg-green-50/50" : "border-border bg-white"}`}>
                      <input 
                        type="radio" 
                        name={`correct-opt-${qIndex}`}
                        className="w-4 h-4 text-green-600 focus:ring-green-500 cursor-pointer"
                        checked={opt.isCorrect}
                        onChange={() => setCorrectOption(qIndex, oIndex)}
                      />
                      <Input 
                        required 
                        value={opt.text} 
                        onChange={e => updateOption(qIndex, oIndex, e.target.value)} 
                        placeholder={`Option ${oIndex + 1}`} 
                        className={`h-9 text-sm ${opt.isCorrect ? "border-green-300 focus-visible:ring-green-500" : ""}`}
                      />
                    </div>
                  ))}
                </div>
                
                <div className="mt-4 pl-8 flex items-center gap-4">
                  <label className="text-sm font-medium text-muted-foreground">Marks assigned:</label>
                  <Input type="number" min={1} value={q.marks} onChange={e => updateQuestion(qIndex, 'marks', parseInt(e.target.value))} className="w-24 h-9" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-4 sticky bottom-6 bg-white/80 backdrop-blur-md p-4 rounded-xl border border-border shadow-lg z-10">
          <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
          <Button type="submit" size="lg" disabled={isSubmitting} className="min-w-[200px]">
            {isSubmitting ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Save className="w-5 h-5 mr-2" />}
            Save & Create Exam
          </Button>
        </div>
      </form>
    </div>
  );
}
