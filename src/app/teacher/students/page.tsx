"use client";

import React from 'react';
import { useListEnrollments } from '@/lib/api-mock';
import { Loader2 } from 'lucide-react';

export default function TeacherStudents() {
  const { data: enrollments, isLoading } = useListEnrollments();

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-heading font-bold text-foreground">Students</h1>
      <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              <th className="px-6 py-4">Student</th>
              <th className="px-6 py-4">Course</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Progress</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {enrollments?.map(e => (
              <tr key={e.id}>
                <td className="px-6 py-4 font-medium">{e.studentName}</td>
                <td className="px-6 py-4">{e.courseName}</td>
                <td className="px-6 py-4 capitalize">{e.status}</td>
                <td className="px-6 py-4">{e.completionPercentage || 0}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
