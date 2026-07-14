import mongoose, { Schema, Document } from 'mongoose';

export interface IEnrollment extends Document {
  studentId: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  status: 'In Progress' | 'Exam Available' | 'Completed';
  enrolledAt: Date;
}

const EnrollmentSchema: Schema = new Schema({
  studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
  status: { type: String, enum: ['In Progress', 'Exam Available', 'Completed'], default: 'In Progress' },
  enrolledAt: { type: Date, default: Date.now },
});

export default mongoose.models.Enrollment || mongoose.model<IEnrollment>('Enrollment', EnrollmentSchema);
