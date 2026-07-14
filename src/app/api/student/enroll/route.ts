import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await req.json();
    const courseId = data.courseId;

    if (!courseId) {
      return NextResponse.json({ error: 'Course ID is required' }, { status: 400 });
    }

    const userId = (session.user as any).id;

    // Check if already enrolled
    const existing = await prisma.enrollment.findFirst({
      where: { userId, courseId }
    });

    if (existing) {
      return NextResponse.json({ error: 'Already enrolled in this course' }, { status: 400 });
    }

    const enrollment = await prisma.enrollment.create({
      data: {
        userId,
        courseId
      }
    });

    return NextResponse.json(enrollment);
  } catch (error) {
    console.error('Failed to enroll student:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
