import mongoose, { Schema, Document } from "mongoose";

export interface ICommentDocument extends Document {
  taskId: mongoose.Types.ObjectId;
  author: {
    uid: string;
    displayName: string;
    photoURL: string;
  };
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

const CommentSchema = new Schema<ICommentDocument>(
  {
    taskId: { type: Schema.Types.ObjectId, ref: "Task", required: true, index: true },
    author: {
      uid: { type: String, required: true },
      displayName: { type: String, required: true },
      photoURL: { type: String, default: "" },
    },
    content: { type: String, required: true },
  },
  { timestamps: true }
);

CommentSchema.index({ taskId: 1, createdAt: -1 });

export default mongoose.models.Comment || mongoose.model<ICommentDocument>("Comment", CommentSchema);
