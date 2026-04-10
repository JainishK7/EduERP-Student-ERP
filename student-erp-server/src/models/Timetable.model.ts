import mongoose, { Schema, Document, Model } from 'mongoose';

export type TimetableDay  = 'Monday'|'Tuesday'|'Wednesday'|'Thursday'|'Friday'|'Saturday';
export type TimetableType = 'Lecture'|'Lab'|'Tutorial';

export interface ITimetable extends Document {
  _id:       mongoose.Types.ObjectId;
  course:    mongoose.Types.ObjectId;
  day:       TimetableDay;
  startTime: string;   // "09:00"
  endTime:   string;   // "10:00"
  room:      string;
  semester:  string;
  type:      TimetableType;
  createdAt: Date;
  updatedAt: Date;
}

const TimetableSchema = new Schema<ITimetable>(
  {
    course:    { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    day:       { type: String, enum: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'], required: true },
    startTime: { type: String, required: true, match: /^\d{2}:\d{2}$/ },
    endTime:   { type: String, required: true, match: /^\d{2}:\d{2}$/ },
    room:      { type: String, required: true, trim: true },
    semester:  { type: String, required: true, trim: true },
    type:      { type: String, enum: ['Lecture','Lab','Tutorial'], default: 'Lecture' },
  },
  { timestamps: true },
);

// Prevent double-booking: same course, day, startTime, semester
TimetableSchema.index({ course: 1, day: 1, startTime: 1, semester: 1 }, { unique: true });

export const Timetable: Model<ITimetable> = mongoose.model<ITimetable>('Timetable', TimetableSchema);
