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
