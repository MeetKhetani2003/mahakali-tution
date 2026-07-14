import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../../auth/[...nextauth]/route';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const resolvedParams = await params;
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any).role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const admission = await prisma.admission.findUnique({
      where: { id: resolvedParams.id }
    });

    if (!admission) {
      return NextResponse.json({ error: 'Admission not found' }, { status: 404 });
    }

    if (!admission.courseId) {
      return NextResponse.json({ error: 'No course associated with this inquiry' }, { status: 400 });
    }

    // Convert or find User
    let userId = '';
    
    // We check if a user with this email exists (if they provided one)
    if (admission.email) {
      let existingUser = await prisma.user.findUnique({
        where: { email: admission.email }
      });
      if (existingUser) {
        userId = existingUser.id;
      } else {
        // Create user
        const newUser = await prisma.user.create({
          data: {
            name: admission.name,
            email: admission.email,
            role: 'student'
            // note: without password, they must use OAuth with the exact email to login
          }
        });
        userId = newUser.id;
      }
    } else {
      // If no email provided, we still have to create a user, but they can't login easily until email is added
      const newUser = await prisma.user.create({
        data: {
          name: admission.name,
          role: 'student'
        }
      });
      userId = newUser.id;
    }

    // Check if already enrolled
    const existingEnrollment = await prisma.enrollment.findFirst({
      where: {
        userId: userId,
        courseId: admission.courseId
      }
    });

    if (!existingEnrollment) {
      await prisma.enrollment.create({
        data: {
          userId: userId,
          courseId: admission.courseId
        }
      });
    }

    // Mark admission as enrolled
    const updatedAdmission = await prisma.admission.update({
      where: { id: admission.id },
      data: { status: 'enrolled' }
    });

    return NextResponse.json(updatedAdmission);
  } catch (error) {
    console.error('Failed to enroll student:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
