import mongoose, { Schema, Document, Model } from 'mongoose';
import bcrypt from 'bcryptjs';

export type UserRole = 'admin' | 'student' | 'professor';

export interface IUser extends Document {
  _id:       mongoose.Types.ObjectId;
  name:      string;
  username:  string;   // login identifier — firstname lowercase e.g. "aarav"
  email:     string;   // kept for info / batch download only
  password:  string;
  role:      UserRole;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidate: string): Promise<boolean>;
}

const UserSchema = new Schema<IUser>(
  {
    name:     { type: String, required: true, trim: true },
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role:     { type: String, enum: ['admin', 'student', 'professor'], required: true },
  },
  { timestamps: true },
);

// Hash password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

UserSchema.methods.comparePassword = async function (
  candidate: string,
): Promise<boolean> {
  return bcrypt.compare(candidate, this.password);
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
UserSchema.set('toJSON', {
  transform: (_doc: any, ret: any) => {
    ret.password = undefined;
    return ret;
  },
});

export const User: Model<IUser> = mongoose.model<IUser>('User', UserSchema);
