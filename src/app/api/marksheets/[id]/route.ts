import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const marksheet = await (prisma as any).marksheet.findUnique({
      where: { id },
      include: {
        user: true,
        course: true,
      }
    });

    if (!marksheet) {
      return NextResponse.json({ error: 'Marksheet not found' }, { status: 404 });
    }

    return NextResponse.json(marksheet);
  } catch (error) {
    console.error('Failed to fetch marksheet:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
