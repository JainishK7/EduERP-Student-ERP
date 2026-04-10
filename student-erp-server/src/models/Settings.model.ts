import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISettings extends Document {
  key:       string;
  value:     number | string | boolean;
  label:     string;
  updatedBy: mongoose.Types.ObjectId;
  updatedAt: Date;
}

const SettingsSchema = new Schema<ISettings>(
  {
    key:       { type: String, required: true, unique: true, trim: true },
    value:     { type: Schema.Types.Mixed, required: true },
    label:     { type: String, required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

export const Settings: Model<ISettings> = mongoose.model<ISettings>('Settings', SettingsSchema);
