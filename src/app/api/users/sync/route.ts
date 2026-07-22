import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import User from "@/models/user.model";

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { uid, email, displayName, photoURL } = body;

    if (!uid || !email) {
      return NextResponse.json({ message: "Missing uid or email" }, { status: 400 });
    }

    const user = await User.findOneAndUpdate(
      { uid },
      { uid, email, displayName: displayName || email.split("@")[0], photoURL: photoURL || "" },
      { upsert: true, new: true }
    );

    return NextResponse.json({ success: true, user });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Failed to sync user" }, { status: 500 });
  }
}

export async function GET() {
  try {
    await connectToDatabase();
    const users = await User.find({}).sort({ displayName: 1 }).select("uid displayName photoURL email");
    return NextResponse.json({ success: true, users });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Failed to fetch users" }, { status: 500 });
  }
}
