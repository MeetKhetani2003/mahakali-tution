"use client";

import React, { useState, useEffect } from 'react';
import { Loader2, PlayCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export default function StudentExams() {
  const [exams, setExams] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeExam, setActiveExam] = useState<any>(null);
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const fetchExams = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/exams');
      if (res.ok) {
        const data = await res.json();
        setExams(data);
      }
    } catch (e) {
      console.error(e);
    }
    setIsLoading(false);
  };

  useEffect(() => { fetchExams(); }, []);

  const startExam = async (id: string) => {
    const res = await fetch(`/api/exams/${id}`);
    if (res.ok) {
      const data = await res.json();
      setActiveExam(data);
      setAnswers({});
    }
  };

  const handleSubmit = async () => {
    if (!confirm('Are you sure you want to submit your exam?')) return;
    
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/exams/${activeExam.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers })
      });
      if (res.ok) {
        toast({ title: 'Exam submitted successfully!' });
        setActiveExam(null);
        fetchExams();
      } else {
        toast({ title: 'Failed to submit exam', variant: 'destructive' });
      }
    } catch (e) {
      toast({ title: 'Error submitting exam', variant: 'destructive' });
    }
    setIsSubmitting(false);
  };

  if (activeExam) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border flex justify-between items-center sticky top-4 z-10">
          <div>
            <h2 className="text-xl font-bold">{activeExam.title}</h2>
            <p className="text-sm text-gray-500">{activeExam.course?.name}</p>
          </div>
          <div className="text-right">
            <div className="text-sm font-bold text-gray-500">Duration</div>
            <div className="text-lg text-blue-600 font-mono">{activeExam.durationMins} Mins</div>
          </div>
        </div>

        <div className="space-y-6">
          {activeExam.questions?.map((q: any, i: number) => (
            <div key={q.id} className="bg-white p-6 rounded-xl shadow-sm border">
              <h3 className="font-semibold text-lg mb-4 flex gap-3">
                <span className="text-blue-600">{i + 1}.</span> 
                <span>{q.text}</span>
                <span className="ml-auto text-sm text-gray-400">[{q.marks} marks]</span>
              </h3>
              <div className="space-y-3 pl-8">
                {q.options?.map((opt: any, optIdx: number) => (
                  <label key={optIdx} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-gray-50 transition-colors ${answers[q.id] === opt.text ? 'border-blue-500 bg-blue-50/50' : ''}`}>
                    <input 
                      type="radio" 
                      name={q.id} 
                      value={opt.text}
                      checked={answers[q.id] === opt.text}
                      onChange={() => setAnswers({...answers, [q.id]: opt.text})}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span>{opt.text}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-4 pb-12">
          <Button size="lg" onClick={handleSubmit} disabled={isSubmitting} className="w-full md:w-auto md:px-12 text-lg">
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <CheckCircle className="w-5 h-5 mr-2" />}
            Submit Final Answers
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">My Exams</h1>
        <p className="text-muted-foreground mt-1">View and take your scheduled examinations.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full py-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : exams.length === 0 ? (
          <div className="col-span-full text-center text-muted-foreground py-12 bg-white rounded-xl border">No exams currently scheduled.</div>
        ) : (
          exams.map(e => {
            const now = new Date().getTime();
            const examEndTime = new Date(e.scheduledDate).getTime() + e.durationMins * 60000;
            const isExpired = now > examEndTime;

            return (
            <div key={e.id} className="bg-white rounded-xl shadow-sm border border-border p-6 flex flex-col">
              <div className="flex-1">
                <div className="text-xs font-bold text-orange-600 mb-2">{e.course?.name}</div>
                <h3 className="font-bold text-lg mb-1">{e.title}</h3>
                <p className="text-sm text-gray-500 mb-2">Duration: {e.durationMins} minutes</p>
                <p className="text-sm font-semibold">Scheduled: {new Date(e.scheduledDate).toLocaleString()}</p>
              </div>
              <div className="mt-6 pt-4 border-t">
                {e.results?.length > 0 ? (
                  <Button disabled variant="outline" className="w-full text-green-600 border-green-200 bg-green-50">Already Submitted</Button>
                ) : isExpired ? (
                  <Button disabled variant="outline" className="w-full text-red-600 border-red-200 bg-red-50">Expired</Button>
                ) : e.status === 'active' ? (
                  <Button onClick={() => startExam(e.id)} className="w-full">
                    <PlayCircle className="w-4 h-4 mr-2" /> Start Exam
                  </Button>
                ) : (
                  <Button disabled variant="outline" className="w-full text-gray-500 bg-gray-50">
                    {e.status === 'upcoming' ? 'Upcoming' : e.status === 'completed' ? 'Completed' : 'Results Declared'}
                  </Button>
                )}
              </div>
            </div>
            );
          })
        )}
      </div>
    </div>
  );
}
