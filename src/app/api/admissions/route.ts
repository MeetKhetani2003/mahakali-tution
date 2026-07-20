import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const data = await req.json();
    
    // Validate required fields
    if (!data.name || !data.phone) {
      return NextResponse.json({ error: 'Name and phone are required' }, { status: 400 });
    }

    const admission = await (prisma as any).admission.create({
      data: {
        name: data.name,
        fatherName: data.fatherName,
        motherName: data.motherName,
        dob: data.dob,
        gender: data.gender,
        address: data.address,
        city: data.city,
        pincode: data.pincode,
        whatsappNumber: data.whatsappNumber,
        qualification: data.qualification,
        photoUrl: data.photoUrl,
        email: data.email,
        phone: data.phone,
        message: data.message,
        courseId: data.course, // Assuming the frontend sends courseId in data.course
        status: 'pending'
      }
    });

    return NextResponse.json(admission);
  } catch (error) {
    console.error('Failed to submit inquiry:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
