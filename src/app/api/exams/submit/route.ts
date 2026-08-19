import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const { examId, answers } = await req.json();

    if (!examId || !answers) {
      return NextResponse.json({ error: 'Missing data' }, { status: 400 });
    }

    // Check if already submitted
    const existingResult = await prisma.examResult.findUnique({
      where: { examId_userId: { examId, userId } }
    });

    if (existingResult) {
      return NextResponse.json({ error: 'You have already submitted this exam.' }, { status: 400 });
    }

    // Get true exam data to evaluate score
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: { questions: true }
    });

    if (!exam) return NextResponse.json({ error: 'Exam not found' }, { status: 404 });
    if (exam.status !== 'active') return NextResponse.json({ error: 'Exam is not currently active.' }, { status: 403 });

    const now = new Date().getTime();
    const examEndTime = new Date(exam.scheduledDate).getTime() + exam.durationMins * 60000;
    if (now > examEndTime) {
      return NextResponse.json({ error: 'Exam has expired.' }, { status: 403 });
    }

    let score = 0;
    let totalMarks = 0;

    exam.questions.forEach(q => {
      totalMarks += q.marks;
      const studentAnswer = answers[q.id]; // The text they selected
      const correctOption = q.options.find(o => o.isCorrect);

      if (correctOption && studentAnswer === correctOption.text) {
        score += q.marks;
      }
    });

    // Save result
    const result = await prisma.examResult.create({
      data: {
        examId,
        userId,
        score,
        totalMarks,
        answers: answers // store their raw answers as JSON
      }
    });

    return NextResponse.json({ success: true, message: 'Exam submitted successfully.' });
  } catch (error) {
    console.error('Failed to submit exam:', error);
    return NextResponse.json({ error: 'Failed to submit exam' }, { status: 500 });
  }
}
