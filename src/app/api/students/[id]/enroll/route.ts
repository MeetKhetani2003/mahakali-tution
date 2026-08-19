import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || ((session.user as any).role !== 'admin' && (session.user as any).role !== 'teacher')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: studentId } = await params;
    const { courseId } = await req.json();

    if (!courseId) {
      return NextResponse.json({ error: 'Course ID is required' }, { status: 400 });
    }

    // Check if student exists
    const student = await prisma.user.findUnique({
      where: { id: studentId, role: 'student' }
    });

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    // Check if already enrolled
    const existing = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: studentId, courseId } }
    });

    if (existing) {
      return NextResponse.json({ error: 'Student is already enrolled in this course' }, { status: 400 });
    }

    const enrollment = await prisma.enrollment.create({
      data: {
        userId: studentId,
        courseId
      },
      include: {
        course: true
      }
    });

    return NextResponse.json(enrollment);
  } catch (error) {
    console.error('Failed to enroll student:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
