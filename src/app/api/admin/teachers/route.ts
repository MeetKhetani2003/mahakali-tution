import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const teachers = prisma.teacherAssignment ? await prisma.user.findMany({
      where: { role: 'teacher' },
      include: {
        teaching: {
          include: {
            course: true
          }
        }
      }
    }) : await prisma.user.findMany({ where: { role: 'teacher' } });

    return NextResponse.json(teachers);
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { userId, courseIds } = body;

    // Upgrade user to teacher
    await prisma.user.update({
      where: { id: userId },
      data: { role: 'teacher' }
    });

    if (prisma.teacherAssignment) {
      // First remove existing assignments for this user
      await prisma.teacherAssignment.deleteMany({
        where: { userId: userId }
      });

      // Then create new ones
      if (courseIds && courseIds.length > 0) {
        const assignments = courseIds.map((courseId: string) => ({
          userId: userId,
          courseId: courseId
        }));
        await prisma.teacherAssignment.createMany({
          data: assignments
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
