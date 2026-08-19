"use client";

import React, { useEffect, useState } from 'react';
import { Loader2, ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function DetailedResultPage() {
  const { id } = useParams();
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    const fetchResult = async () => {
      try {
        const res = await fetch(`/api/student/results/${id}`);
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || 'Failed to load results');
        }
        const data = await res.json();
        setResult(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    fetchResult();
  }, [id]);

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  if (error) return <div className="p-12 text-center text-red-500 font-semibold">{error}</div>;
  if (!result) return <div className="p-12 text-center text-gray-500">Result not found.</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/student/results">
          <Button variant="ghost" size="icon"><ArrowLeft className="w-5 h-5" /></Button>
        </Link>
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Detailed Result</h1>
          <p className="text-muted-foreground mt-1">{result.examTitle} - {result.courseName}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-6 flex flex-wrap gap-8 items-center justify-between">
        <div>
          <div className="text-sm font-bold text-gray-500 uppercase">Score</div>
          <div className="text-3xl font-bold text-primary">{result.obtainedMarks} / {result.totalMarks}</div>
        </div>
        <div>
          <div className="text-sm font-bold text-gray-500 uppercase">Percentage</div>
          <div className="text-3xl font-bold">{result.percentage}%</div>
        </div>
        <div>
          <div className="text-sm font-bold text-gray-500 uppercase">Status</div>
          <div className={`text-2xl font-bold ${result.isPassed ? 'text-green-600' : 'text-red-600'}`}>
            {result.isPassed ? 'PASSED' : 'FAILED'}
          </div>
        </div>
        <div>
          <div className="text-sm font-bold text-gray-500 uppercase">Correct</div>
          <div className="text-2xl font-bold text-green-600">{result.correctAnswersCount}</div>
        </div>
        <div>
          <div className="text-sm font-bold text-gray-500 uppercase">Wrong</div>
          <div className="text-2xl font-bold text-red-600">{result.wrongAnswersCount}</div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold mb-4">Question Breakdown</h2>
        {result.questions.map((q: any, index: number) => (
          <div key={q.id} className={`bg-white p-6 rounded-xl shadow-sm border-l-4 ${q.isCorrect ? 'border-l-green-500' : 'border-l-red-500'}`}>
            <h3 className="font-semibold text-lg mb-4 flex gap-3">
              <span>{index + 1}.</span> 
              <span>{q.text}</span>
              <span className="ml-auto text-sm text-gray-400">[{q.marks} marks]</span>
            </h3>
            
            <div className="space-y-3 pl-8">
              {q.options.map((opt: any, optIdx: number) => {
                const isStudentChoice = q.studentAnswer === opt.text;
                const isCorrectChoice = q.correctAnswer === opt.text;
                
                let optionClass = "border-gray-200 text-gray-600";
                let Icon: React.ReactNode = null;

                if (isCorrectChoice) {
                  optionClass = "border-green-500 bg-green-50 text-green-800 font-bold";
                  Icon = <CheckCircle2 className="w-5 h-5 text-green-600 ml-auto" />;
                } else if (isStudentChoice && !isCorrectChoice) {
                  optionClass = "border-red-500 bg-red-50 text-red-800 font-bold";
                  Icon = <XCircle className="w-5 h-5 text-red-600 ml-auto" />;
                }

                return (
                  <div key={optIdx} className={`flex items-center gap-3 p-3 rounded-lg border ${optionClass}`}>
                    <div className="w-4 h-4 rounded-full border border-gray-400 flex-shrink-0 flex items-center justify-center">
                      {isStudentChoice && <div className="w-2 h-2 rounded-full bg-gray-600" />}
                    </div>
                    <span>{opt.text}</span>
                    {Icon}
                  </div>
                );
              })}
            </div>
            {!q.isCorrect && (
              <div className="mt-4 pl-8 text-sm text-red-600 font-medium">
                You selected: {q.studentAnswer || 'No answer'} <br/>
                Correct answer: {q.correctAnswer}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
