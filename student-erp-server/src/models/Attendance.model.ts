import mongoose, { Schema, Document, Model } from 'mongoose';

export type AttendanceStatus = 'Present' | 'Absent' | 'Late';

export interface IAttendance extends Document {
  _id:      mongoose.Types.ObjectId;
  student:  mongoose.Types.ObjectId;
  course:   mongoose.Types.ObjectId;
  date:     string;
  status:   AttendanceStatus;
  createdAt: Date;
  updatedAt: Date;
}

const AttendanceSchema = new Schema<IAttendance>(
  {
    student: { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    course:  { type: Schema.Types.ObjectId, ref: 'Course',  required: true },
    date:    { type: String, required: true }, // stored as "YYYY-MM-DD"
    status:  { type: String, enum: ['Present', 'Absent', 'Late'], required: true },
  },
  { timestamps: true },
);

// Enforce one attendance record per student per course per day
AttendanceSchema.index({ student: 1, course: 1, date: 1 }, { unique: true });

export const Attendance: Model<IAttendance> = mongoose.model<IAttendance>(
  'Attendance',
  AttendanceSchema,
);
