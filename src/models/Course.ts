import mongoose, { Schema, Document } from 'mongoose';

export interface ICourse extends Document {
  name: string;
  slug: string;
  duration: string;
  description?: string;
  syllabus: { title: string; topics: string[] }[];
}

const CourseSchema: Schema = new Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  duration: { type: String, required: true },
  description: { type: String },
  syllabus: [{
    title: { type: String },
    topics: [{ type: String }]
  }],
});

export default mongoose.models.Course || mongoose.model<ICourse>('Course', CourseSchema);
