import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Course from '@/models/Course';
import { coursesData } from '@/lib/courseData';
import User from '@/models/User';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    await connectToDatabase();

    // Clear existing courses
    await Course.deleteMany({});
    
    // Insert new courses
    const insertedCourses = await Course.insertMany(coursesData);

    // Create a default admin user
    const adminExists = await User.findOne({ email: 'admin@mahakali.com' });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await User.create({
        name: 'Super Admin',
        email: 'admin@mahakali.com',
        phone: '1234567890',
        dob: new Date('1990-01-01'),
        passwordHash: hashedPassword,
        role: 'admin'
      });
    }

    return NextResponse.json({ 
      message: 'Database seeded successfully', 
      coursesCount: insertedCourses.length,
      admin: 'admin@mahakali.com / admin123'
    });
  } catch (error: any) {
    console.error('Seeding error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
