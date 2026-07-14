import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Certificate from '@/models/Certificate';
import Course from '@/models/Course';
import User from '@/models/User';

export async function POST(req: Request) {
  try {
    const { id, serialNo, courseId, registrationNo } = await req.json();

    await connectToDatabase();

    let cert;

    if (id) {
      // Verification by QR Code / Unique ID
      cert = await Certificate.findById(id).populate('courseId').populate('studentId').lean();
    } else {
      // Manual Verification
      cert = await Certificate.findOne({
        serialNo,
        registrationNo,
        courseId
      }).populate('courseId').populate('studentId').lean();
    }

    if (!cert) {
      return NextResponse.json({ valid: false, message: 'Certificate Not Found' }, { status: 404 });
    }

    const course = cert.courseId as any;
    const student = cert.studentId as any;

    return NextResponse.json({
      valid: true,
      certificate: {
        studentName: student.name,
        birthDate: student.dob,
        serialNo: cert.serialNo,
        registrationNo: cert.registrationNo,
        instituteName: "Mahakali Computer Academy",
        courseName: course.name,
        duration: course.duration,
        dateOfIssue: cert.issueDate,
      }
    });

  } catch (error: any) {
    console.error('Verification error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
