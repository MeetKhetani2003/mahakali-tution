import mongoose, { Schema, Document } from 'mongoose';

export interface IQuestion {
  questionText: string;
  type: 'mcq' | 'short';
  options?: string[];
  correctAnswer?: string;
}

export interface IExam extends Document {
  courseId: mongoose.Types.ObjectId;
  title: string;
  durationMinutes: number;
  passingScore: number;
  isPublished: boolean;
  questions: IQuestion[];
}

const ExamSchema: Schema = new Schema({
  courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
  title: { type: String, required: true },
  durationMinutes: { type: Number, required: true },
  passingScore: { type: Number, required: true },
  isPublished: { type: Boolean, default: false },
  questions: [{
    questionText: { type: String, required: true },
    type: { type: String, enum: ['mcq', 'short'], required: true },
    options: [{ type: String }],
    correctAnswer: { type: String }
  }],
});

export default mongoose.models.Exam || mongoose.model<IExam>('Exam', ExamSchema);
