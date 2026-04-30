import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  auth0Id: string;
  email: string;
  name: string;
  preferredLanguage: string;
  country: string;
  region?: string;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  totalQueries: number;
  lastActiveAt: Date;
}

const UserSchema = new Schema({
  auth0Id:           { type: String, required: true, unique: true, index: true },
  email:             { type: String, required: true, unique: true, lowercase: true, trim: true },
  name:              { type: String, required: true, trim: true },
  preferredLanguage: { type: String, default: 'en', enum: ['en','hi','mr','ta','te','bn','gu'] },
  country:           { type: String, default: 'IN' },
  region:            { type: String },
  isActive:          { type: Boolean, default: true },
  totalQueries:      { type: Number, default: 0 },
  lastActiveAt:      { type: Date, default: Date.now },
}, { timestamps: true });

UserSchema.index({ email: 1, auth0Id: 1 });
export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
