import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const assignedOnly = url.searchParams.get('assigned') === 'true';
    
    let whereClause: any = {};
    
    if (assignedOnly) {
      const session = await getServerSession(authOptions);
      if (session?.user) {
        if ((session.user as any).role === 'teacher') {
          const assignments = await prisma.teacherAssignment.findMany({
            where: { userId: (session.user as any).id },
            select: { courseId: true }
          });
          whereClause.id = { in: assignments.map(a => a.courseId) };
        } else if ((session.user as any).role === 'student') {
          const enrollments = await prisma.enrollment.findMany({
            where: { userId: (session.user as any).id },
            select: { courseId: true }
          });
          whereClause.id = { in: enrollments.map(e => e.courseId) };
        }
      }
    }

    const courses = await prisma.course.findMany({
      where: whereClause,
      orderBy: { createdAt: 'asc' },
    });
    return NextResponse.json(courses);
  } catch (error) {
    console.error('Failed to fetch courses:', error);
    return NextResponse.json({ error: 'Failed to fetch courses' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await req.json();
    const course = await prisma.course.create({
      data: {
        name: data.name,
        shortName: data.shortName,
        duration: data.duration,
        description: data.description,
        bannerImage: data.bannerImage,
        overview: data.overview,
        curriculum: data.curriculum,
        careerImpact: data.careerImpact,
      }
    });

    return NextResponse.json(course);
  } catch (error) {
    console.error('Failed to create course:', error);
    return NextResponse.json({ error: 'Failed to create course' }, { status: 500 });
  }
}
