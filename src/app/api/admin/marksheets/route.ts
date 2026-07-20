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

    // Use any so it doesn't fail TS compilation if generate wasn't run
    const marksheets = await (prisma as any).marksheet.findMany({
      include: {
        user: true,
        course: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(marksheets);
  } catch (error) {
    console.error('Failed to fetch marksheets:', error);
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

    if (!data.studentName || !data.courseId || !data.serialNo || !data.registrationNo || !data.subjects) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    let totalMarks = 0;
    let obtainedMarks = 0;

    data.subjects.forEach((sub: any) => {
      totalMarks += Number(sub.totalMarks || 0);
      obtainedMarks += Number(sub.obtainedMarks || 0);
    });

    // Calculate Grade (S >= 85%, A >= 75%, B >= 65%, C >= 55%, D >= 50%)
    let grade = 'F';
    if (totalMarks > 0) {
      const percentage = (obtainedMarks / totalMarks) * 100;
      if (percentage >= 85) grade = 'S';
      else if (percentage >= 75) grade = 'A';
      else if (percentage >= 65) grade = 'B';
      else if (percentage >= 55) grade = 'C';
      else if (percentage >= 50) grade = 'D';
    }

    const marksheet = await (prisma as any).marksheet.create({
      data: {
        userId: data.userId || null,
        studentName: data.studentName,
        courseId: data.courseId,
        rollNumber: data.registrationNo || data.serialNo,
        subjects: data.subjects,
        totalMarks,
        obtainedMarks,
        grade,
        serialNo: data.serialNo,
        registrationNo: data.registrationNo,
        duration: data.duration || '3 Months',
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        issueDate: data.issueDate ? new Date(data.issueDate) : null,
        studentPhotoId: data.studentPhotoId || null,
        subjectsCovered: data.subjectsCovered || null
      }
    });

    return NextResponse.json(marksheet, { status: 201 });
  } catch (error) {
    console.error('Failed to create marksheet:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
