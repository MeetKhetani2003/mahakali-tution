import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || ((session.user as any).role !== 'admin' && (session.user as any).role !== 'teacher')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const resolvedParams = await params;

    const results = await prisma.examResult.findMany({
      where: { examId: resolvedParams.id },
      include: {
        user: { select: { name: true, email: true } }
      },
      orderBy: { submittedAt: 'desc' }
    });

    return NextResponse.json(results);
  } catch (error) {
    console.error('Failed to fetch exam results:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
