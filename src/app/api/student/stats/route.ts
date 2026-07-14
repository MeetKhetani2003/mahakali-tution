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

    const enrolledCourses = await prisma.enrollment.count({
      where: { userId }
    });

    const completedExams = await prisma.examResult.count({
      where: { userId }
    });

    // Mocking attendance and pending assignments since we haven't built those modules yet
    const attendancePercentage = 85;
    const pendingAssignments = 2;

    return NextResponse.json({
      enrolledCourses,
      completedExams,
      attendancePercentage,
      pendingAssignments
    });
  } catch (error) {
    console.error('Failed to fetch student stats:', error);
    return NextResponse.json({ error: 'Failed to fetch student stats' }, { status: 500 });
  }
}
