import React from 'react';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function AdminResults() {
  const session = await getServerSession(authOptions);
  if (!session || ((session.user as any).role !== 'admin' && (session.user as any).role !== 'teacher')) {
    redirect('/login');
  }

  const results = await prisma.examResult.findMany({
    include: {
      user: true,
      exam: {
        include: {
          course: true
        }
      }
    },
    orderBy: {
      submittedAt: 'desc'
    }
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-heading font-bold text-foreground">Global Exam Results</h1>
      
      <div className="bg-white rounded-xl shadow-sm border border-border overflow-hidden">
        {results.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">No exam results found in the system yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-muted/50 border-b">
              <tr>
                <th className="text-left p-4 font-semibold">Student Name</th>
                <th className="text-left p-4 font-semibold">Email</th>
                <th className="text-left p-4 font-semibold">Exam Title</th>
                <th className="text-left p-4 font-semibold">Course</th>
                <th className="text-center p-4 font-semibold">Score</th>
                <th className="text-center p-4 font-semibold">Submitted On</th>
                <th className="text-right p-4 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {results.map((res: any) => {
                const percentage = Math.round((res.score / res.totalMarks) * 100);
                const isPassed = percentage >= 35; // Example passing threshold
                
                return (
                  <tr key={res.id} className="hover:bg-muted/50">
                    <td className="p-4 font-medium">{res.user?.name || 'Unknown User'}</td>
                    <td className="p-4 text-muted-foreground">{res.user?.email || 'N/A'}</td>
                    <td className="p-4 font-semibold">{res.exam?.title}</td>
                    <td className="p-4 text-xs text-muted-foreground">{res.exam?.course?.name}</td>
                    <td className="p-4 text-center">
                      <div className="font-bold">{res.score} / {res.totalMarks}</div>
                      <div className={`text-xs font-bold ${isPassed ? 'text-green-600' : 'text-red-600'}`}>
                        {percentage}%
                      </div>
                    </td>
                    <td className="p-4 text-center text-muted-foreground">
                      {format(new Date(res.submittedAt), 'MMM dd, yyyy h:mm a')}
                    </td>
                    <td className="p-4 text-right">
                      <Link href={`/admin/exams/${res.examId}/results/${res.id}`}>
                        <Button size="sm" variant="outline">
                          View Paper
                        </Button>
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
