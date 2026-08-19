import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const resolvedParams = await params;
    const userId = (session.user as any).id;

    const result = await prisma.examResult.findUnique({
      where: { id: resolvedParams.id },
      include: {
        exam: {
          include: {
            course: true,
            questions: true
          }
        }
      }
    });

    if (!result) return NextResponse.json({ error: 'Result not found' }, { status: 404 });
    if (result.userId !== userId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    if (result.exam.status !== 'results_declared') return NextResponse.json({ error: 'Results are not declared yet' }, { status: 403 });

    // Calculate correct/wrong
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

    return NextResponse.json({
      id: result.id,
      examId: result.examId,
      examTitle: result.exam.title,
      courseName: result.exam.course.name,
      obtainedMarks: result.score,
      totalMarks: result.totalMarks,
      percentage: Math.round((result.score / result.totalMarks) * 100),
      isPassed: Math.round((result.score / result.totalMarks) * 100) >= 35,
      submittedAt: result.submittedAt,
      correctAnswersCount,
      wrongAnswersCount,
      questions: questionsWithFeedback
    });

  } catch (error) {
    console.error('Failed to fetch detailed result:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
