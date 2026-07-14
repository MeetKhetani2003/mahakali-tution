import mongoose, { Schema, Document } from 'mongoose';

export interface ICertificate extends Document {
  studentId: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  serialNo: string;
  registrationNo: string;
  issueDate: Date;
  pdfFileId: string; // GridFS file ID or URL
  qrCodeUrl: string;
  status: 'allocated';
}

const CertificateSchema: Schema = new Schema({
  studentId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
  serialNo: { type: String, required: true, unique: true },
  registrationNo: { type: String, required: true, unique: true },
  issueDate: { type: Date, default: Date.now },
  pdfFileId: { type: String, required: true },
  qrCodeUrl: { type: String, required: true },
  status: { type: String, enum: ['allocated'], default: 'allocated' },
});

export default mongoose.models.Certificate || mongoose.model<ICertificate>('Certificate', CertificateSchema);
