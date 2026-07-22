import mongoose, { Schema, Document } from "mongoose";

export interface IUserDocument extends Document {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  password?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUserDocument>(
  {
    uid: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, index: true },
    displayName: { type: String, required: true },
    photoURL: { type: String, default: "" },
    password: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model<IUserDocument>("User", UserSchema);
