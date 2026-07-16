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

    const fees = await prisma.feePayment.findMany({
      include: { 
        course: true,
        user: true,
        admission: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(fees);
  } catch (error) {
    console.error('Failed to fetch fees:', error);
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
    
    if (!data.amount || !data.courseId) {
      return NextResponse.json({ error: 'Amount and Course are required' }, { status: 400 });
    }

    if (!data.userId && !data.admissionId) {
      return NextResponse.json({ error: 'Must assign payment to either a User or an Admission' }, { status: 400 });
    }

    const feePayment = await prisma.feePayment.create({
      data: {
        userId: data.userId || null,
        admissionId: data.admissionId || null,
        courseId: data.courseId,
        amount: parseFloat(data.amount),
        paymentMethod: data.paymentMethod || 'cash',
        receiptNumber: data.receiptNumber || null,
        notes: data.notes || null,
      }
    });

    return NextResponse.json(feePayment, { status: 201 });
  } catch (error) {
    console.error('Failed to record fee payment:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
