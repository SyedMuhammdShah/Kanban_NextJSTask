import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Comment from "@/models/comment.model";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const body = await request.json();
    const { content } = body;

    const updatedComment = await Comment.findByIdAndUpdate(
      id,
      { content },
      { new: true }
    );

    if (!updatedComment) {
      return NextResponse.json({ message: "Comment not found" }, { status: 404 });
    }

    if ((global as any).io) {
      (global as any).io.emit("comment:updated", updatedComment);
    }

    return NextResponse.json({ success: true, comment: updatedComment });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Failed to update comment" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;

    const deletedComment = await Comment.findByIdAndDelete(id);

    if (!deletedComment) {
      return NextResponse.json({ message: "Comment not found" }, { status: 404 });
    }

    if ((global as any).io) {
      (global as any).io.emit("comment:deleted", { _id: id, taskId: deletedComment.taskId });
    }

    return NextResponse.json({ success: true, message: "Comment deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Failed to delete comment" }, { status: 500 });
  }
}
