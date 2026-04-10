import mongoose, { Schema, Document, Model } from 'mongoose';

export type StudentStatus = 'Active' | 'Inactive';

export interface IStudent extends Document {
  _id:        mongoose.Types.ObjectId;
  studentId:  string;
  name:       string;
  email:      string;
  department: string;
  year:       number;
  cgpa:       number;
  status:     StudentStatus;
  user:       mongoose.Types.ObjectId;
  createdAt:  Date;
  updatedAt:  Date;
}

const StudentSchema = new Schema<IStudent>(
  {
    studentId:  { type: String, required: true, unique: true, trim: true, uppercase: true },
    name:       { type: String, required: true, trim: true },
    email:      { type: String, required: true, unique: true, lowercase: true, trim: true },
    department: { type: String, required: true, trim: true },
    year:       { type: Number, required: true, min: 1, max: 4 },
    cgpa:       { type: Number, required: true, min: 0, max: 10 },
    status:     { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
    user:       { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

// Text index for search
StudentSchema.index({ name: 'text', studentId: 'text', email: 'text' });

export const Student: Model<IStudent> = mongoose.model<IStudent>('Student', StudentSchema);
