import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import nodemailer from 'nodemailer';
import { format } from 'date-fns';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role === 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { examId } = await req.json();
    if (!examId) return NextResponse.json({ error: 'Exam ID required' }, { status: 400 });

    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: { course: true }
    });

    if (!exam) return NextResponse.json({ error: 'Exam not found' }, { status: 404 });

    const enrollments = await prisma.enrollment.findMany({
      where: { courseId: exam.courseId },
      include: { user: true }
    });

    if (enrollments.length === 0) {
      return NextResponse.json({ message: 'No students enrolled in this course to notify.' });
    }

    // Configure Nodemailer Transport
    const transporter = nodemailer.createTransport({
      service: 'gmail', // You can change this to standard SMTP host
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    const formattedDate = format(new Date(exam.scheduledDate), 'PPP p');

    // Send emails
    const emailPromises = enrollments.map(enrollment => {
      if (!enrollment.user.email) return Promise.resolve();

      const mailOptions = {
        from: `"Mahakali Academy" <${process.env.SMTP_USER}>`,
        to: enrollment.user.email,
        subject: `Upcoming Exam: ${exam.title}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-w-xl mx-auto p-4 bg-gray-50 border rounded-lg">
            <h2 style="color: #2b6cb0;">Examination Notice</h2>
            <p>Hello <strong>${enrollment.user.name || 'Student'}</strong>,</p>
            <p>A new exam has been scheduled for your course: <strong>${exam.course.name}</strong>.</p>
            <div style="background: white; padding: 16px; border-radius: 8px; margin: 20px 0; border: 1px solid #e2e8f0;">
              <p style="margin: 0 0 10px 0;"><strong>Exam Title:</strong> ${exam.title}</p>
              <p style="margin: 0 0 10px 0;"><strong>Scheduled Date & Time:</strong> ${formattedDate}</p>
              <p style="margin: 0;"><strong>Duration:</strong> ${exam.durationMins} minutes</p>
            </div>
            <p>Please log in to your dashboard to access the exam on the scheduled date.</p>
            <br/>
            <p>Best regards,<br/>Mahakali Computer Academy Team</p>
          </div>
        `
      };

      return transporter.sendMail(mailOptions);
    });

    await Promise.all(emailPromises);

    return NextResponse.json({ message: `Notifications sent to ${enrollments.length} students.` });
  } catch (error) {
    console.error('Failed to send notifications:', error);
    return NextResponse.json({ error: 'Failed to send notifications' }, { status: 500 });
  }
}
