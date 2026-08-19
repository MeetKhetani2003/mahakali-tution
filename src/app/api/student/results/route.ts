import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as any).id;

    const results = await prisma.examResult.findMany({
      where: { 
        userId,
        exam: {
          status: 'results_declared'
        }
      },
      include: {
        exam: {
          include: {
            course: true
          }
        }
      },
      orderBy: { submittedAt: 'desc' }
    });

    const formattedResults = results.map(r => {
      const percentage = Math.round((r.score / r.totalMarks) * 100);
      return {
        id: r.id,
        examId: r.examId,
        examTitle: r.exam.title,
        courseName: r.exam.course.name,
        obtainedMarks: r.score,
        totalMarks: r.totalMarks,
        percentage,
        isPassed: percentage >= 35, // Passing criteria
        submittedAt: r.submittedAt
      };
    });

    return NextResponse.json(formattedResults);
  } catch (error) {
    console.error('Failed to fetch student results:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
