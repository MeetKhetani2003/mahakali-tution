"use client";

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2, Clock, AlertTriangle, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export default function TakeExam() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();

  const [exam, setExam] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // State for exam answers: { questionId: "selected option text" }
  const [answers, setAnswers] = useState<Record<string, string>>({});
  
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);

  useEffect(() => {
    fetch(`/api/student/exams/${id}`)
      .then(res => {
        if (!res.ok) throw new Error('Cannot take this exam');
        return res.json();
      })
      .then(data => {
        setExam(data);
        setIsLoading(false);
      })
      .catch((err) => {
        toast({ title: 'Exam is unavailable or locked.', variant: 'destructive' });
        router.push('/student/exams');
      });
  }, [id, router, toast]);

  const handleSelectOption = (questionId: string, optionText: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: optionText
    }));
  };

  const handleSubmit = async () => {
    if (Object.keys(answers).length < exam.questions.length) {
      if (!confirm("You have unanswered questions. Are you sure you want to submit?")) {
        return;
      }
    } else {
      if (!confirm("Ready to submit your exam?")) return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/exams/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examId: id, answers })
      });
      
      const data = await res.json();
      if (res.ok) {
        toast({ title: `Exam Submitted! Score: ${data.score}/${data.totalMarks}` });
        router.push('/student/exams');
      } else {
        toast({ title: data.error || 'Failed to submit exam', variant: 'destructive' });
        setIsSubmitting(false);
      }
    } catch (err) {
      toast({ title: 'Error submitting exam', variant: 'destructive' });
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-gray-50"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>;
  }

  const currentQ = exam.questions[currentQuestionIdx];
  const isLastQuestion = currentQuestionIdx === exam.questions.length - 1;

  return (
    <div className="fixed inset-0 z-50 bg-gray-50 flex flex-col h-screen">
      {/* Header Bar */}
      <div className="h-16 bg-white border-b flex items-center justify-between px-6 shadow-sm shrink-0">
        <div className="font-bold text-lg font-heading">{exam.title}</div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-primary font-bold bg-primary/10 px-4 py-2 rounded-lg">
            <Clock className="w-5 h-5" />
            <span>{exam.durationMins} Mins Allocated</span>
          </div>
          <Button variant="destructive" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            Submit Exam
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Sidebar Nav */}
        <div className="w-64 bg-white border-r overflow-y-auto p-4 shrink-0 hidden md:block">
          <h3 className="font-semibold text-muted-foreground uppercase text-xs mb-4">Questions Navigation</h3>
          <div className="grid grid-cols-4 gap-2">
            {exam.questions.map((q: any, idx: number) => {
              const isAnswered = !!answers[q.id];
              const isCurrent = currentQuestionIdx === idx;
              return (
                <button
                  key={q.id}
                  onClick={() => setCurrentQuestionIdx(idx)}
                  className={`w-10 h-10 rounded flex items-center justify-center font-bold text-sm transition-all ${
                    isCurrent ? "bg-primary text-primary-foreground ring-2 ring-primary ring-offset-2" :
                    isAnswered ? "bg-green-100 text-green-700 border border-green-300" :
                    "bg-gray-100 text-gray-500 hover:bg-gray-200 border border-gray-200"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Question Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-12">
          <div className="max-w-3xl mx-auto">
            <div className="bg-white rounded-2xl shadow-sm border border-border p-8 mb-6">
              
              <div className="flex justify-between items-center mb-6 border-b pb-4">
                <span className="font-bold text-lg text-primary">Question {currentQuestionIdx + 1} of {exam.questions.length}</span>
                <span className="text-sm font-semibold bg-gray-100 px-3 py-1 rounded-full">{currentQ.marks} Marks</span>
              </div>

              <h2 className="text-2xl font-medium mb-8 leading-relaxed text-gray-800">
                {currentQ.text}
              </h2>

              <div className="space-y-4">
                {currentQ.options.map((opt: any, idx: number) => {
                  const isSelected = answers[currentQ.id] === opt.text;
                  return (
                    <label 
                      key={idx} 
                      className={`flex items-center p-5 border-2 rounded-xl cursor-pointer transition-all ${
                        isSelected ? "border-primary bg-primary/5" : "border-gray-200 hover:border-gray-300 bg-white"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q-${currentQ.id}`}
                        className="w-5 h-5 text-primary border-gray-300 focus:ring-primary mr-4"
                        checked={isSelected}
                        onChange={() => handleSelectOption(currentQ.id, opt.text)}
                      />
                      <span className={`text-lg ${isSelected ? "font-semibold text-primary" : "text-gray-700"}`}>
                        {opt.text}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-between items-center">
              <Button 
                variant="outline" 
                size="lg" 
                onClick={() => setCurrentQuestionIdx(prev => prev - 1)}
                disabled={currentQuestionIdx === 0}
              >
                <ArrowLeft className="w-4 h-4 mr-2" /> Previous
              </Button>
              
              {!isLastQuestion ? (
                <Button 
                  size="lg" 
                  onClick={() => setCurrentQuestionIdx(prev => prev + 1)}
                >
                  Next <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button 
                  size="lg" 
                  variant="default"
                  className="bg-green-600 hover:bg-green-700 text-white"
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                >
                  Finish Exam <CheckCircle2 className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
