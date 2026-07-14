import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';

export async function GET(req: Request, context: any) {
  try {
    const resolvedParams = await context.params;
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const examId = resolvedParams.id;
    const userId = (session.user as any).id;

    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: {
        course: true,
        questions: true,
        results: {
          where: { userId }
        }
      }
    });

    if (!exam) return NextResponse.json({ error: 'Exam not found' }, { status: 404 });

    // Check if the scheduled time has arrived
    if (new Date() < new Date(exam.scheduledDate)) {
      return NextResponse.json({ error: 'Exam has not started yet' }, { status: 403 });
    }

    // Strip the correct answers before sending to client to prevent cheating
    const safeExam = {
      ...exam,
      questions: exam.questions.map(q => ({
        id: q.id,
        text: q.text,
        marks: q.marks,
        options: q.options.map(opt => ({ text: opt.text }))
      }))
    };

    return NextResponse.json(safeExam);
  } catch (error) {
    console.error('Failed to fetch exam:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
