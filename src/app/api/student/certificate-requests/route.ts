import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

// GET: student's own requests
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = (session.user as any).id;

    const requests = await (prisma as any).certificateRequest.findMany({
      where: { userId },
      include: { course: true },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(requests);
  } catch (error) {
    console.error('Failed to fetch certificate requests:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// POST: student submits a new request
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = (session.user as any).id;
    const data = await req.json();

    if (!data.courseId) {
      return NextResponse.json({ error: 'Course is required' }, { status: 400 });
    }

    // Check if already requested for this course
    const existing = await (prisma as any).certificateRequest.findFirst({
      where: { userId, courseId: data.courseId, status: { in: ['pending', 'approved'] } },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'You already have a pending or approved request for this course.' },
        { status: 409 }
      );
    }

    const request = await (prisma as any).certificateRequest.create({
      data: {
        userId,
        courseId: data.courseId,
        reason: data.reason || null,
      },
      include: { course: true },
    });

    return NextResponse.json(request, { status: 201 });
  } catch (error) {
    console.error('Failed to create certificate request:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
