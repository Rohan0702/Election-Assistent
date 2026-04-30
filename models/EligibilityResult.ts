import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IEligibilityResult extends Document {
  userId?: Types.ObjectId;
  sessionToken: string;
  answers: Record<string, string>;
  isEligible: boolean;
  reasons: string[];
  nextSteps: string[];
  country: string;
  checkedAt: Date;
}

const EligibilityResultSchema = new Schema({
  userId:       { type: Schema.Types.ObjectId, ref: 'User', default: null },
  sessionToken: { type: String, required: true },
  answers:      { type: Map, of: String, required: true },
  isEligible:   { type: Boolean, required: true },
  reasons:      [{ type: String }],
  nextSteps:    [{ type: String }],
  country:      { type: String, default: 'IN' },
  checkedAt:    { type: Date, default: Date.now },
}, { timestamps: true });

export default mongoose.models.EligibilityResult || mongoose.model<IEligibilityResult>('EligibilityResult', EligibilityResultSchema);
