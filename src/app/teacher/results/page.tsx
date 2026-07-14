"use client";

import React from 'react';
import { useListResults } from '@/lib/api-mock';
import { Loader2 } from 'lucide-react';

export default function TeacherResults() {
  const { data: results, isLoading } = useListResults();

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-heading font-bold text-foreground">Class Results</h1>
      <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              <th className="px-6 py-4">Student ID</th>
              <th className="px-6 py-4">Exam</th>
              <th className="px-6 py-4">Score</th>
              <th className="px-6 py-4">Result</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {results?.map(r => (
              <tr key={r.id}>
                <td className="px-6 py-4">Student #{r.studentId}</td>
                <td className="px-6 py-4">{r.examTitle}</td>
                <td className="px-6 py-4 font-bold">{r.percentage}%</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${r.isPassed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {r.isPassed ? 'PASS' : 'FAIL'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
