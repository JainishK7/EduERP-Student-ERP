import mongoose, { Schema, Document, Model } from 'mongoose';

export type FeeStatus = 'Paid' | 'Pending' | 'Overdue' | 'Partial';
export type FeeType   = 'Tuition' | 'Library' | 'Lab' | 'Exam';

export interface IFee extends Document {
  _id:           mongoose.Types.ObjectId;
  student:       mongoose.Types.ObjectId;
  semester:      string;
  feeType:       FeeType;
  amount:        number;
  paidAmount:    number;
  dueDate:       Date;
  paidDate?:     Date;
  status:        FeeStatus;
  transactionId?: string;
  remarks?:      string;
  createdAt:     Date;
  updatedAt:     Date;
}

const FeeSchema = new Schema<IFee>(
  {
    student:       { type: Schema.Types.ObjectId, ref: 'Student', required: true },
    semester:      { type: String, required: true, trim: true },
    feeType:       { type: String, enum: ['Tuition','Library','Lab','Exam'], required: true },
    amount:        { type: Number, required: true, min: 0 },
    paidAmount:    { type: Number, default: 0, min: 0 },
    dueDate:       { type: Date, required: true },
    paidDate:      { type: Date },
    status:        { type: String, enum: ['Paid','Pending','Overdue','Partial'], default: 'Pending' },
    transactionId: { type: String, trim: true },
    remarks:       { type: String, trim: true },
  },
  { timestamps: true },
);

// Prevent duplicate fee entries for same student+semester+feeType
FeeSchema.index({ student: 1, semester: 1, feeType: 1 }, { unique: true });

export const Fee: Model<IFee> = mongoose.model<IFee>('Fee', FeeSchema);
