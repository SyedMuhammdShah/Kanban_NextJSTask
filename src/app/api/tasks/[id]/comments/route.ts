import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Comment from "@/models/comment.model";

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
    await connectToDatabase();
    const { id } = await params;
    const body = await request.json();
    const { content, author } = body;

    if (!content || !author || !author.uid) {
      return NextResponse.json({ message: "Content and author are required" }, { status: 400 });
    }

    const newComment = await Comment.create({
      taskId: id,
      content,
      author,
    });

    if ((global as any).io) {
      (global as any).io.emit("comment:added", newComment);
    }

    return NextResponse.json({ success: true, comment: newComment }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Failed to add comment" }, { status: 500 });
  }
}
