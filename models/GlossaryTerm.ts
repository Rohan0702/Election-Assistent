import mongoose, { Schema, Document } from 'mongoose';

export interface IGlossaryTerm extends Document {
  term: string;
  definition: string;
  category: string;
  languages: Record<string, { term: string; definition: string }>;
  tags: string[];
  relatedTerms: string[];
  isActive: boolean;
  viewCount: number;
}

const GlossaryTermSchema = new Schema({
  term:         { type: String, required: true, unique: true, trim: true },
  definition:   { type: String, required: true },
  category:     { type: String, required: true, enum: ['Voting','Registration','System','Administration','Candidates','Legal'] },
  languages:    { type: Map, of: { term: String, definition: String }, default: {} },
  tags:         [{ type: String }],
  relatedTerms: [{ type: String }],
  isActive:     { type: Boolean, default: true },
  viewCount:    { type: Number, default: 0 },
}, { timestamps: true });

GlossaryTermSchema.index({ term: 'text', definition: 'text', tags: 'text' }); // Full-text search
export default mongoose.models.GlossaryTerm || mongoose.model<IGlossaryTerm>('GlossaryTerm', GlossaryTermSchema);
