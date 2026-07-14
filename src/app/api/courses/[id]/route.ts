import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await props.params;
    const course = await prisma.course.findUnique({
      where: { id: id }
    });

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const enrollmentCount = prisma.enrollment ? await prisma.enrollment.count({
      where: { courseId: id }
    }) : 0;

    return NextResponse.json({
      ...course,
      enrollmentCount: enrollmentCount
    });
  } catch (error: any) {
    console.error('Failed to fetch course details:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error', stack: error.stack }, { status: 500 });
  }
}

export async function PUT(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await props.params;
    const body = await req.json();
    
    const course = await prisma.course.update({
      where: { id: id },
      data: {
        name: body.name,
        shortName: body.shortName,
        duration: body.duration,
        description: body.description,
        overview: body.overview,
        curriculum: body.curriculum,
        careerImpact: body.careerImpact,
        ...(body.bannerImage ? { bannerImage: body.bannerImage } : {})
      }
    });
    
    return NextResponse.json(course);
  } catch (error: any) {
    console.error('Failed to update course:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(req: Request, props: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await props.params;
    
    await prisma.course.delete({
      where: { id: id }
    });
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Failed to delete course:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
