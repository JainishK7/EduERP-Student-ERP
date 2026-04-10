import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICourse extends Document {
  _id:          mongoose.Types.ObjectId;
  courseId:     string;
  name:         string;
  department:   string;
  credits:      number;
  faculty:      string;
  enrolledCount: number;
  createdAt:    Date;
  updatedAt:    Date;
}

const CourseSchema = new Schema<ICourse>(
  {
    courseId:      { type: String, required: true, unique: true, trim: true, uppercase: true },
    name:          { type: String, required: true, trim: true },
    department:    { type: String, required: true, trim: true },
    credits:       { type: Number, required: true, min: 1, max: 6 },
    faculty:       { type: String, required: true, trim: true },
    enrolledCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Course: Model<ICourse> = mongoose.model<ICourse>('Course', CourseSchema);
