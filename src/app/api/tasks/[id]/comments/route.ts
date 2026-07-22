import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Comment from "@/models/comment.model";
import { verifyAuth } from "@/lib/auth-guard";
import { z } from "zod";

const createCommentSchema = z.object({
  content: z.string().min(1, "Comment content is required"),
  author: z.object({
    uid: z.string(),
    displayName: z.string(),
    photoURL: z.string().optional().default(""),
  }).optional(),
});

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const comments = await Comment.find({ taskId: id }).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, comments });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Failed to fetch comments" }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authUser = await verifyAuth(request);
    if (!authUser) {
      return NextResponse.json({ message: "Unauthorized. Please log in." }, { status: 401 });
    }

    await connectToDatabase();
    const { id } = await params;
    const body = await request.json();

    const validation = createCommentSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ message: "Invalid comment content" }, { status: 400 });
    }

    const { content } = validation.data;
    const authorPayload = validation.data.author || {
      uid: authUser.uid,
      displayName: authUser.displayName,
      photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(authUser.displayName)}&background=0058BE&color=fff&bold=true`,
    };

    const newComment = await Comment.create({
      taskId: id,
      content,
      author: authorPayload,
    });

    if ((global as any).io) {
      (global as any).io.emit("comment:added", newComment);
    }

    return NextResponse.json({ success: true, comment: newComment }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Failed to add comment" }, { status: 500 });
  }
}
