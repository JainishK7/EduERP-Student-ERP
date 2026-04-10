import mongoose, { Schema, Document, Model } from 'mongoose';

export type LetterGrade = 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D' | 'F';

const GRADE_POINTS: Record<LetterGrade, number> = {
  'A+': 10, A: 9, 'B+': 8, B: 7, 'C+': 6, C: 5, D: 4, F: 0,
};

export interface IGrade extends Document {
  _id:         mongoose.Types.ObjectId;
  student:     mongoose.Types.ObjectId;
  course:      mongoose.Types.ObjectId;
  grade:       LetterGrade;
  gradePoints: number;
  semester:    string;
  createdAt:   Date;
  updatedAt:   Date;
}

const GradeSchema = new Schema<IGrade>(
  {
    student:     { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    course:      { type: Schema.Types.ObjectId, ref: 'Course',  required: true },
    grade:       { type: String, enum: Object.keys(GRADE_POINTS), required: true },
    gradePoints: { type: Number },
    semester:    { type: String, required: true, default: 'Semester VI' },
  },
  { timestamps: true },
);

// Auto-compute gradePoints before save
GradeSchema.pre('save', function (next) {
  this.gradePoints = GRADE_POINTS[this.grade] ?? 0;
  next();
});

// Pre findOneAndUpdate hook to also recompute gradePoints
GradeSchema.pre('findOneAndUpdate', function (next) {
  const update = this.getUpdate() as { grade?: LetterGrade; gradePoints?: number };
  if (update?.grade) {
    update.gradePoints = GRADE_POINTS[update.grade] ?? 0;
  }
  next();
});

// One grade per student per course per semester
GradeSchema.index({ student: 1, course: 1, semester: 1 }, { unique: true });

export const Grade: Model<IGrade> = mongoose.model<IGrade>('Grade', GradeSchema);
export { GRADE_POINTS };
