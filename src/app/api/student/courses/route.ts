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

    // Fetch all courses and indicate if the student is enrolled
    const allCourses = await prisma.course.findMany({
      include: {
        enrollments: {
          where: { userId }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const coursesWithEnrollmentStatus = allCourses.map(course => ({
      ...course,
      isEnrolled: course.enrollments.length > 0,
      enrolledAt: course.enrollments.length > 0 ? course.enrollments[0].createdAt : null,
      enrollments: undefined // remove the raw array
    }));

    return NextResponse.json(coursesWithEnrollmentStatus);
  } catch (error) {
    console.error('Failed to fetch student courses:', error);
    return NextResponse.json({ error: 'Failed to fetch student courses' }, { status: 500 });
  }
}
