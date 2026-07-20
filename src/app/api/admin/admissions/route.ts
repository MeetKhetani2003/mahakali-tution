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

    const url = new URL(req.url);
    const status = url.searchParams.get('status');

    let whereClause: any = {};
    if (status && status !== 'all') {
      whereClause.status = status;
    }

    const admissions = await prisma.admission.findMany({
      where: whereClause,
      include: { course: true },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(admissions);
  } catch (error) {
    console.error('Failed to fetch admissions:', error);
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
    
    if (!data.name || !data.phone) {
      return NextResponse.json({ error: 'Name and Phone are required' }, { status: 400 });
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
        email: data.email || null,
        phone: data.phone,
        courseId: data.courseId || null,
        notes: data.notes || null,
        status: data.status || 'pending',
      }
    });

    return NextResponse.json(admission, { status: 201 });
  } catch (error) {
    console.error('Failed to create admission:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
