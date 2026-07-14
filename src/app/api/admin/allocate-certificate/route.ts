import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Certificate from '@/models/Certificate';
import User from '@/models/User';
import Course from '@/models/Course';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import mongoose from 'mongoose';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const { studentId, courseId } = await req.json();

    if (!studentId || !courseId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const conn = await connectToDatabase();
    
    const student = await User.findById(studentId);
    const course = await Course.findById(courseId);

    if (!student || !course) {
      return NextResponse.json({ error: 'Student or Course not found' }, { status: 404 });
    }

    // 1. Generate PDF
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([842, 595]); // A4 Landscape
    
    // Background and styling for certificate
    page.drawRectangle({
      x: 20, y: 20, width: 802, height: 555,
      borderColor: rgb(0.043, 0.122, 0.306), // Navy Blue
      borderWidth: 5,
    });

    const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

    page.drawText('MAHAKALI COMPUTER ACADEMY', { x: 170, y: 500, size: 30, font, color: rgb(0.043, 0.122, 0.306) });
    page.drawText('CERTIFICATE OF COMPLETION', { x: 230, y: 450, size: 24, font, color: rgb(0.96, 0.65, 0.14) });
    
    page.drawText('This is to certify that', { x: 330, y: 380, size: 16, font: regularFont });
    page.drawText(student.name.toUpperCase(), { x: 280, y: 340, size: 28, font });
    
    page.drawText('has successfully completed the course', { x: 290, y: 290, size: 16, font: regularFont });
    page.drawText(course.name, { x: 250, y: 250, size: 20, font, color: rgb(0.043, 0.122, 0.306) });
    
    page.drawText(`Duration: ${course.duration}`, { x: 370, y: 210, size: 14, font: regularFont });

    const serialNo = `MCA-${Date.now()}`;
    const registrationNo = `REG-${Math.floor(Math.random() * 1000000)}`;

    page.drawText(`Serial No: ${serialNo}`, { x: 50, y: 80, size: 12, font: regularFont });
    page.drawText(`Reg No: ${registrationNo}`, { x: 50, y: 60, size: 12, font: regularFont });
    page.drawText(`Date: ${new Date().toLocaleDateString()}`, { x: 50, y: 40, size: 12, font: regularFont });

    // Mock QR Code placeholder
    page.drawRectangle({ x: 680, y: 40, width: 100, height: 100, color: rgb(0.9, 0.9, 0.9) });
    page.drawText('QR CODE', { x: 700, y: 85, size: 12, font: regularFont });

    const pdfBytes = await pdfDoc.save();

    // 2. Upload to GridFS
    const bucket = new mongoose.mongo.GridFSBucket(conn.connection.db, {
      bucketName: 'certificates'
    });

    const uploadStream = bucket.openUploadStream(`${serialNo}.pdf`, {
      metadata: { contentType: 'application/pdf' }
    });

    uploadStream.end(pdfBytes);

    await new Promise((resolve, reject) => {
      uploadStream.on('finish', resolve);
      uploadStream.on('error', reject);
    });

    const fileId = uploadStream.id.toString();

    // 3. Save Record to Database
    const certificate = await Certificate.create({
      studentId: student._id,
      courseId: course._id,
      serialNo,
      registrationNo,
      pdfFileId: fileId,
      qrCodeUrl: `${process.env.NEXTAUTH_URL}/verify-certificate?id=`,
      status: 'allocated'
    });

    certificate.qrCodeUrl = `${process.env.NEXTAUTH_URL}/verify-certificate?id=${certificate._id}`;
    await certificate.save();

    // 4. Send Email (Mock/Log for now unless SMTP is configured)
    if (process.env.SMTP_HOST && process.env.SMTP_USER) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: '"Mahakali Academy" <noreply@mahakali.com>',
        to: student.email,
        subject: `Your Certificate for ${course.name} is ready!`,
        text: `Congratulations ${student.name}!\n\nYou have successfully completed ${course.name}. Your certificate is attached.`,
        attachments: [
          {
            filename: `${serialNo}.pdf`,
            content: Buffer.from(pdfBytes),
          }
        ]
      });
    } else {
      console.log(`[Email Mock] Certificate generated for ${student.email}. Attachments: ${serialNo}.pdf`);
    }

    return NextResponse.json({ message: 'Certificate allocated successfully', certificateId: certificate._id }, { status: 201 });
  } catch (error: any) {
    console.error('Certificate allocation error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
