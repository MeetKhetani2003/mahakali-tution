import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const certificates = await (prisma as any).certificateRecord.findMany({
      include: {
        user: true,
        course: true,
        marksheet: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(certificates);
  } catch (error) {
    console.error('Failed to fetch certificates:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await req.json();

    if (!data.studentName || !data.courseId || !data.serialNo || !data.registrationNo) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const certificate = await (prisma as any).certificateRecord.create({
      data: {
        userId: data.userId || null,
        studentName: data.studentName,
        courseId: data.courseId,
        marksheetId: data.marksheetId || null,
        studentPhotoId: data.studentPhotoId || null,
        serialNo: data.serialNo,
        registrationNo: data.registrationNo,
        duration: data.duration,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        issueDate: new Date(data.issueDate),
        grade: data.grade
      }
    });

    return NextResponse.json(certificate, { status: 201 });
  } catch (error) {
    console.error('Failed to create certificate:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
