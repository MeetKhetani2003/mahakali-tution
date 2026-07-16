import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../auth/[...nextauth]/route';

export async function PUT(req: Request, context: any) {
  try {
    const resolvedParams = await context.params;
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

    // If marked as enrolled, try to auto-enroll if user exists
    if (status === 'enrolled' && admission.email && admission.courseId) {
      const user = await prisma.user.findUnique({
        where: { email: admission.email }
      });
      
      if (user) {
        // Create enrollment if it doesn't exist
        const existingEnrollment = await prisma.enrollment.findUnique({
          where: {
            userId_courseId: {
              userId: user.id,
              courseId: admission.courseId
            }
          }
        });

        if (!existingEnrollment) {
          await prisma.enrollment.create({
            data: {
              userId: user.id,
              courseId: admission.courseId
            }
          });
        }
      }
    }

    return NextResponse.json(admission);
  } catch (error) {
    console.error('Failed to update admission:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
