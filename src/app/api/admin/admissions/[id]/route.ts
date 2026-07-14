import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await req.json();
    const { status, notes } = data;

    const admission = await prisma.admission.update({
      where: { id: resolvedParams.id },
      data: {
        ...(status && { status }),
        ...(notes !== undefined && { notes })
      }
    });

    return NextResponse.json(admission);
  } catch (error) {
    console.error('Failed to update admission:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
