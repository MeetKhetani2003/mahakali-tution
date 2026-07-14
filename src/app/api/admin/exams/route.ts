import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Exam from '@/models/Exam';

export async function POST(req: Request) {
  try {
    const { courseId, title, durationMinutes, passingScore, questions, isPublished } = await req.json();

    if (!courseId || !title || !durationMinutes || !passingScore || !questions) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    await connectToDatabase();

    const exam = await Exam.create({
      courseId,
      title,
      durationMinutes,
      passingScore,
      questions,
      isPublished: isPublished || false,
    });

    return NextResponse.json({ message: 'Exam created successfully', examId: exam._id }, { status: 201 });
  } catch (error: any) {
    console.error('Failed to create exam:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
