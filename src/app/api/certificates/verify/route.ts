import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const { serialNo } = await req.json();

    if (!serialNo) {
      return NextResponse.json({ error: 'Serial number is required' }, { status: 400 });
    }

    const certificate = await (prisma as any).certificateRecord.findFirst({
      where: { serialNo },
      include: {
        user: true,
        course: true,
      }
    });

    if (!certificate) {
      return NextResponse.json({ error: 'Certificate not found. Please check the serial number.' }, { status: 404 });
    }

    return NextResponse.json({
      valid: true,
      certificate: {
        id: certificate.id,
        studentName: certificate.studentName || certificate.user?.name,
        courseName: certificate.course?.name,
        issueDate: certificate.issueDate,
        grade: certificate.grade,
        serialNo: certificate.serialNo,
        registrationNo: certificate.registrationNo
      }
    });
  } catch (error) {
    console.error('Failed to verify certificate:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
