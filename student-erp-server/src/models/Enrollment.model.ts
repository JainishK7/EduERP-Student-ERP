import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IEnrollment extends Document {
  student:   mongoose.Types.ObjectId;
  course:    mongoose.Types.ObjectId;
  semester:  string;
  createdAt: Date;
}

const EnrollmentSchema = new Schema<IEnrollment>(
  {
    student:  { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    course:   { type: Schema.Types.ObjectId, ref: 'Course',  required: true },
    semester: { type: String, required: true, default: 'Semester VI' },
  },
  { timestamps: true },
);

EnrollmentSchema.index({ student: 1, course: 1, semester: 1 }, { unique: true });

export const Enrollment: Model<IEnrollment> = mongoose.model<IEnrollment>('Enrollment', EnrollmentSchema);
