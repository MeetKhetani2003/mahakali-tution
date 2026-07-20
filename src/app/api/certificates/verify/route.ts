import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const { serialNo } = await req.json();

    if (!serialNo) {
      return NextResponse.json({ error: 'Serial number is required' }, { status: 400 });
    }

    let document = await (prisma as any).certificateRecord.findFirst({
      where: { serialNo },
      include: {
        user: true,
        course: true,
      }
    });
    let type = 'certificate';

    if (!document) {
      document = await (prisma as any).marksheet.findFirst({
        where: { serialNo },
        include: {
          user: true,
          course: true,
        }
      });
      type = 'marksheet';
    }

    if (!document) {
      return NextResponse.json({ error: 'Document not found. Please check the serial number.' }, { status: 404 });
    }

    return NextResponse.json({
      valid: true,
      type,
      certificate: {
        id: document.id,
        studentName: document.studentName || document.user?.name,
        courseName: document.course?.name,
        issueDate: document.issueDate,
        grade: document.grade,
        serialNo: document.serialNo,
        registrationNo: document.registrationNo
      }
    });
  } catch (error) {
    console.error('Failed to verify certificate:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
