import React from 'react';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import Link from 'next/link';

export default async function AdminViewPaper({ params }: { params: Promise<{ id: string, resultId: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session || ((session.user as any).role !== 'admin' && (session.user as any).role !== 'teacher')) {
    redirect('/login');
  }

  const resolvedParams = await params;

  const result = await prisma.examResult.findUnique({
    where: { id: resolvedParams.resultId },
    include: {
      exam: {
        include: {
          course: true,
          questions: true
        }
      },
      user: true
    }
  });

  if (!result) return <div className="p-12 text-center">Result not found.</div>;

  let correctAnswersCount = 0;
  let wrongAnswersCount = 0;
  
  const studentAnswers = result.answers as { [key: string]: string } || {};

  const questionsWithFeedback = result.exam.questions.map(q => {
    const studentAns = studentAnswers[q.id];
    const correctOpt = q.options.find(o => o.isCorrect);
    const isCorrect = correctOpt && studentAns === correctOpt.text;
    
    if (studentAns) {
      if (isCorrect) correctAnswersCount++;
      else wrongAnswersCount++;
    }

    return {
      id: q.id,
      text: q.text,
      marks: q.marks,
      options: q.options,
      studentAnswer: studentAns,
      correctAnswer: correctOpt?.text,
      isCorrect
    };
  });

  const percentage = Math.round((result.score / result.totalMarks) * 100);
  const isPassed = percentage >= 35;

  return (
    <div className="max-w-4xl mx-auto space-y-6 p-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/exams">
          <button className="p-2 border rounded hover:bg-gray-50"><ArrowLeft className="w-5 h-5" /></button>
        </Link>
        <div>
          <h1 className="text-3xl font-heading font-bold text-foreground">Student Paper</h1>
          <p className="text-muted-foreground mt-1">{result.user.name} ({result.user.email}) - {result.exam.title}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-6 flex flex-wrap gap-8 items-center justify-between">
        <div>
          <div className="text-sm font-bold text-gray-500 uppercase">Score</div>
          <div className="text-3xl font-bold text-primary">{result.score} / {result.totalMarks}</div>
        </div>
        <div>
          <div className="text-sm font-bold text-gray-500 uppercase">Percentage</div>
          <div className="text-3xl font-bold">{percentage}%</div>
        </div>
        <div>
          <div className="text-sm font-bold text-gray-500 uppercase">Status</div>
          <div className={`text-2xl font-bold ${isPassed ? 'text-green-600' : 'text-red-600'}`}>
            {isPassed ? 'PASSED' : 'FAILED'}
          </div>
        </div>
        <div>
          <div className="text-sm font-bold text-gray-500 uppercase">Correct</div>
          <div className="text-2xl font-bold text-green-600">{correctAnswersCount}</div>
        </div>
        <div>
          <div className="text-sm font-bold text-gray-500 uppercase">Wrong</div>
          <div className="text-2xl font-bold text-red-600">{wrongAnswersCount}</div>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-bold mb-4">Question Breakdown</h2>
        {questionsWithFeedback.map((q: any, index: number) => (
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
                Student selected: {q.studentAnswer || 'No answer'} <br/>
                Correct answer: {q.correctAnswer}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
