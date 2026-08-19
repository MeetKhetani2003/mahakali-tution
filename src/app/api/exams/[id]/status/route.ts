import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || ((session.user as any).role !== 'admin' && (session.user as any).role !== 'teacher')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const resolvedParams = await params;
    const { status } = await req.json();

    if (!['upcoming', 'active', 'completed', 'results_declared'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    // Teacher check
    if ((session.user as any).role === 'teacher') {
      const exam = await prisma.exam.findUnique({ where: { id: resolvedParams.id } });
      if (!exam) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      
      const assignment = await prisma.teacherAssignment.findUnique({
        where: { userId_courseId: { userId: (session.user as any).id, courseId: exam.courseId } }
      });
      if (!assignment) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const updatedExam = await prisma.exam.update({
      where: { id: resolvedParams.id },
      data: { status }
    });

    return NextResponse.json(updatedExam);
  } catch (error) {
    console.error('Failed to update exam status:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
