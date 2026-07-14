import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function GET(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role === 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: studentId } = await props.params;
    
    const student = await prisma.user.findUnique({
      where: { id: studentId, role: 'student' }
    });

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    // Failsafe for Next.js caching old Prisma clients
    const enrollments = prisma.enrollment ? await prisma.enrollment.findMany({
      where: { userId: studentId },
      include: { course: true }
    }) : [];

    const examResults = (prisma as any).examResult ? await (prisma as any).examResult.findMany({
      where: { userId: studentId },
      include: { exam: { include: { course: true } } }
    }) : [];

    return NextResponse.json({
      ...student,
      enrollments,
      examResults
    });
  } catch (error) {
    console.error('Error fetching student details:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
