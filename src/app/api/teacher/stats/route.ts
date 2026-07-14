import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'teacher') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = (session.user as any).id;

    // 1. Get courses the teacher is assigned to
    const assignments = await prisma.teacherAssignment.findMany({
      where: { userId },
      select: { courseId: true }
    });
    const courseIds = assignments.map(a => a.courseId);

    // 2. Count distinct students enrolled in these courses
    const uniqueStudents = await prisma.enrollment.findMany({
      where: { courseId: { in: courseIds } },
      select: { userId: true },
      distinct: ['userId']
    });
    const studentsCount = uniqueStudents.length;

    // 3. Count courses assigned
    const coursesCount = courseIds.length;

    // 4. Count ungraded assignment submissions for these courses
    const ungradedCount = await prisma.assignmentSubmission.count({
      where: {
        grade: null,
        assignment: { courseId: { in: courseIds } }
      }
    });

    // 5. Count total exams for these courses
    const examsCount = await prisma.exam.count({
      where: { courseId: { in: courseIds } }
    });

    return NextResponse.json({
      studentsCount,
      coursesCount,
      ungradedCount,
      examsCount
    });

  } catch (error) {
    console.error('Failed to fetch teacher stats:', error);
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
