import mongoose, { Schema, Document, Model } from "mongoose";

export interface NoteDocument extends Document {
  user: mongoose.Types.ObjectId;
  title: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

const noteSchema = new Schema<NoteDocument>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

noteSchema.index({ user: 1, title: 1 });

const Note: Model<NoteDocument> = mongoose.models.Note || mongoose.model<NoteDocument>("Note", noteSchema);
export default Note;


