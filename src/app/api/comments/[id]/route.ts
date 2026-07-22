import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Comment from "@/models/comment.model";
import { verifyAuth } from "@/lib/auth-guard";
import { z } from "zod";

const updateCommentSchema = z.object({
  content: z.string().min(1, "Comment content cannot be empty"),
});

export async function PUT(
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

    const validation = updateCommentSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ message: "Comment content cannot be empty" }, { status: 400 });
    }

    const { content } = validation.data;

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
    const authUser = await verifyAuth(request);
    if (!authUser) {
      return NextResponse.json({ message: "Unauthorized. Please log in." }, { status: 401 });
    }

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
