"use client";

import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useListResults } from '@/lib/api-mock';
import { Loader2, Award, Trophy, Target } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export default function StudentResults() {
  const { user } = useAuth();
  const { data: resultsData, isLoading } = useListResults({ studentId: user?.id });

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  const results = resultsData || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold text-foreground">Exam Results</h1>
        <p className="text-muted-foreground mt-1">View your performance reports.</p>
      </div>

      {results.length === 0 ? (
        <div className="bg-white rounded-xl border border-border p-12 text-center">
          <Target className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">No Results Yet</h2>
          <p className="text-muted-foreground">You haven't completed any exams yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {results.map(res => (
            <div key={res.id} className="bg-white rounded-xl shadow-sm border border-border overflow-hidden relative">
              <div className={`absolute top-0 left-0 w-2 h-full ${res.isPassed ? 'bg-green-500' : 'bg-red-500'}`} />
              <div className="p-6 pl-8">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-1">{res.courseName}</p>
                    <h3 className="font-bold text-lg leading-tight">{res.examTitle}</h3>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-bold ${res.isPassed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {res.isPassed ? 'PASSED' : 'FAILED'}
                  </div>
                </div>

                <div className="flex items-center gap-6 py-4 border-y border-border mb-4">
                  <div className="flex-1 text-center">
                    <p className="text-3xl font-heading font-bold text-primary mb-1">{res.percentage}%</p>
                    <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider">Score</p>
                  </div>
                  <div className="w-px h-12 bg-border"></div>
                  <div className="flex-1 text-center">
                    <p className="text-3xl font-heading font-bold text-foreground mb-1">{res.obtainedMarks}<span className="text-lg text-muted-foreground">/{res.totalMarks}</span></p>
                    <p className="text-xs text-muted-foreground uppercase font-semibold tracking-wider">Marks</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Correct Answers</span>
                    <span className="font-semibold text-green-600">{res.correctAnswers || 0}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Wrong Answers</span>
                    <span className="font-semibold text-red-600">{res.wrongAnswers || 0}</span>
                  </div>
                  {res.rank && (
                    <div className="flex justify-between text-sm mt-4 pt-4 border-t border-border">
                      <span className="text-muted-foreground flex items-center gap-1"><Trophy className="w-4 h-4 text-yellow-500" /> Class Rank</span>
                      <span className="font-bold text-lg text-foreground">#{res.rank}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
