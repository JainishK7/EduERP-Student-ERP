import mongoose, { Schema, Document, Model } from 'mongoose';

export type NoticeType     = 'General' | 'Exam' | 'Event' | 'Academic';
export type NoticePriority = 'High' | 'Medium' | 'Low';

export interface INotice extends Document {
  _id:       mongoose.Types.ObjectId;
  title:     string;
  body:      string;
  type:      NoticeType;
  priority:  NoticePriority;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const NoticeSchema = new Schema<INotice>(
  {
    title:     { type: String, required: true, trim: true },
    body:      { type: String, required: true, trim: true },
    type:      { type: String, enum: ['General', 'Exam', 'Event', 'Academic'], default: 'General' },
    priority:  { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true },
);

export const Notice: Model<INotice> = mongoose.model<INotice>('Notice', NoticeSchema);
