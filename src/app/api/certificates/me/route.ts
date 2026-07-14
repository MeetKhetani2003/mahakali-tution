import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import connectToDatabase from '@/lib/mongodb';
import Certificate from '@/models/Certificate';

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();
    
    const certificates = await Certificate.find({ studentId: (session.user as any).id })
      .populate('courseId', 'name')
      .lean();

    return NextResponse.json({ certificates });
  } catch (error: any) {
    console.error('Failed to fetch certificates:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
