import mongoose, { Schema, Document } from "mongoose";

export interface ITaskDocument extends Document {
  title: string;
  description: string;
  status: "todo" | "in_progress" | "done";
  priority: "low" | "medium" | "high" | "urgent";
  order: number;
  assignedTo: {
    uid: string;
    displayName: string;
    photoURL: string;
    email: string;
  };
  createdBy: {
    uid: string;
    displayName: string;
    photoURL: string;
    email: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema<ITaskDocument>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    status: { type: String, enum: ["todo", "in_progress", "done"], default: "todo" },
    priority: { type: String, enum: ["low", "medium", "high", "urgent"], default: "low" },
    order: { type: Number, required: true, default: 0 },
    assignedTo: {
      uid: { type: String, required: true },
      displayName: { type: String, required: true },
      photoURL: { type: String, default: "" },
      email: { type: String, default: "" },
    },
    createdBy: {
      uid: { type: String, required: true },
      displayName: { type: String, required: true },
      photoURL: { type: String, default: "" },
      email: { type: String, default: "" },
    },
  },
  { timestamps: true }
);

TaskSchema.index({ status: 1, order: 1 });

export default mongoose.models.Task || mongoose.model<ITaskDocument>("Task", TaskSchema);
