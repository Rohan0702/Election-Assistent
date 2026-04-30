import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ISession extends Document {
  userId: Types.ObjectId;
  sessionToken: string;
  title: string;
  language: string;
  messageCount: number;
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
  isArchived: boolean;
}

const SessionSchema = new Schema({
  userId:       { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  sessionToken: { type: String, required: true, unique: true },
  title:        { type: String, default: 'New Conversation' },
  language:     { type: String, default: 'en' },
  messageCount: { type: Number, default: 0 },
  expiresAt:    { type: Date, default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) },
  isArchived:   { type: Boolean, default: false },
}, { timestamps: true });

SessionSchema.index({ userId: 1, createdAt: -1 });
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL auto-delete
export default mongoose.models.Session || mongoose.model<ISession>('Session', SessionSchema);
