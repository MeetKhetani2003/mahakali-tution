import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const url = new URL(req.url);
    const courseId = url.searchParams.get('courseId');

    let whereClause: any = {};
    if (courseId) whereClause.courseId = courseId;

    if ((session.user as any).role === 'teacher') {
      const teacherAssignments = await prisma.teacherAssignment.findMany({
        where: { userId: (session.user as any).id },
        select: { courseId: true }
      });
      const allowedCourseIds = teacherAssignments.map(a => a.courseId);
      
      if (courseId && !allowedCourseIds.includes(courseId)) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
      if (!courseId) {
        whereClause.courseId = { in: allowedCourseIds };
      }
    }

    const assignments = await prisma.assignment.findMany({
      where: whereClause,
      include: { course: true, _count: { select: { submissions: true } } },
      orderBy: { dueDate: 'asc' }
    });

    return NextResponse.json(assignments);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || ((session.user as any).role !== 'admin' && (session.user as any).role !== 'teacher')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { title, description, dueDate, courseId } = await req.json();

    if ((session.user as any).role === 'teacher') {
      const teacherAssignment = await prisma.teacherAssignment.findUnique({
        where: { userId_courseId: { userId: (session.user as any).id, courseId } }
      });
      if (!teacherAssignment) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const assignment = await prisma.assignment.create({
      data: {
        title,
        description,
        dueDate: new Date(dueDate),
        courseId
      }
    });

    return NextResponse.json(assignment);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
