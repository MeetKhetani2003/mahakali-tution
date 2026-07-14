import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';

export async function POST(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await props.params;
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const { answers } = await req.json(); // { [questionId]: selectedOptionText }

    const exam = await prisma.exam.findUnique({
      where: { id },
      include: { questions: true }
    });

    if (!exam) return NextResponse.json({ error: 'Not Found' }, { status: 404 });

    let score = 0;
    let totalMarks = 0;

    exam.questions.forEach(q => {
      totalMarks += q.marks;
      const studentAnswer = answers[q.id];
      const correctOption = q.options.find(o => o.isCorrect);
      
      if (studentAnswer && correctOption && studentAnswer === correctOption.text) {
        score += q.marks;
      }
    });

    const result = await prisma.examResult.upsert({
      where: { examId_userId: { examId: id, userId } },
      update: { score, totalMarks, answers },
      create: { examId: id, userId, score, totalMarks, answers }
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
