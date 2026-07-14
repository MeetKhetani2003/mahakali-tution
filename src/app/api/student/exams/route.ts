import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as any).id;

    // Get all courses student is enrolled in
    const enrollments = await prisma.enrollment.findMany({
      where: { userId },
      select: { courseId: true }
    });

    const courseIds = enrollments.map(e => e.courseId);

    // Fetch exams for those courses, including the result if it exists for this user
    const exams = await prisma.exam.findMany({
      where: {
        courseId: { in: courseIds }
      },
      include: {
        course: true,
        _count: { select: { questions: true } },
        results: {
          where: { userId }
        }
      },
      orderBy: { scheduledDate: 'desc' }
    });

    return NextResponse.json(exams);
  } catch (error) {
    console.error('Failed to fetch student exams:', error);
    return NextResponse.json({ error: 'Failed to fetch student exams' }, { status: 500 });
  }
}
