import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IMessage extends Document {
  sessionId: Types.ObjectId;
  userId: Types.ObjectId;
  role: 'user' | 'assistant';
  content: string;
  tokensUsed?: number;
  flagged: boolean;
  flagReason?: string;
  language: string;
  createdAt: Date;
}

const MessageSchema = new Schema({
  sessionId:  { type: Schema.Types.ObjectId, ref: 'Session', required: true, index: true },
  userId:     { type: Schema.Types.ObjectId, ref: 'User', required: true },
  role:       { type: String, enum: ['user', 'assistant'], required: true },
  content:    { type: String, required: true, maxlength: 4000 },
  tokensUsed: { type: Number },
  flagged:    { type: Boolean, default: false },
  flagReason: { type: String },
  language:   { type: String, default: 'en' },
}, { timestamps: true });

MessageSchema.index({ sessionId: 1, createdAt: 1 });
export default mongoose.models.Message || mongoose.model<IMessage>('Message', MessageSchema);
