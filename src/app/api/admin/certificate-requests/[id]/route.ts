import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const data = await req.json();

    const request = await (prisma as any).certificateRequest.update({
      where: { id },
      data: {
        status: data.status,
        adminNote: data.adminNote,
      },
    });

    return NextResponse.json(request);
  } catch (error) {
    console.error('Failed to update certificate request:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
