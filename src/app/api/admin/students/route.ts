import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import User from '@/models/User';
import Enrollment from '@/models/Enrollment';
import Certificate from '@/models/Certificate';

export async function GET() {
  try {
    await connectToDatabase();

    // Fetch all students
    const students = await User.find({ role: 'student' }).select('-passwordHash').lean();

    // Fetch all enrollments
    const enrollments = await Enrollment.find().populate('courseId').lean();

    // Fetch all certificates
    const certificates = await Certificate.find().lean();

    // Map enrollments and certificates to students
    const studentsWithDetails = students.map((student: any) => {
      const studentEnrollments = enrollments.filter((e: any) => e.studentId.toString() === student._id.toString());
      
      const enrichedEnrollments = studentEnrollments.map((e: any) => {
        const hasCertificate = certificates.some(
          (c: any) => c.studentId.toString() === student._id.toString() && c.courseId.toString() === e.courseId._id.toString()
        );
        return {
          ...e,
          hasCertificate
        };
      });

      return {
        ...student,
        enrollments: enrichedEnrollments
      };
    });

    return NextResponse.json({ students: studentsWithDetails });
  } catch (error: any) {
    console.error('Failed to fetch students:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
