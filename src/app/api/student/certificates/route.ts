import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userId = (session.user as any).id;

    const certificates = await (prisma as any).certificateRecord.findMany({
      where: { userId },
      include: { course: true },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(certificates);
  } catch (error) {
    console.error('Failed to fetch certificates:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
