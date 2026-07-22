import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Task from "@/models/task.model";
import Comment from "@/models/comment.model";
import { verifyAuth } from "@/lib/auth-guard";
import { z } from "zod";

const updateTaskSchema = z.object({
  title: z.string().min(1).max(150).optional(),
  description: z.string().min(1).optional(),
  status: z.enum(["todo", "in_progress", "done"]).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  order: z.number().optional(),
  assignedTo: z.object({
    uid: z.string(),
    displayName: z.string(),
    photoURL: z.string().optional().default(""),
    email: z.string().optional().default(""),
  }).optional(),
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

    const validation = updateTaskSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ message: "Invalid payload for task update" }, { status: 400 });
    }

    const updatedTask = await Task.findByIdAndUpdate(id, validation.data, { new: true });

    if (!updatedTask) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 });
    }

    if ((global as any).io) {
      (global as any).io.emit("task:updated", updatedTask);
    }

    return NextResponse.json({ success: true, task: updatedTask });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Failed to update task" }, { status: 500 });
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

    const deletedTask = await Task.findByIdAndDelete(id);

    if (!deletedTask) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 });
    }

    // Delete all associated comments
    await Comment.deleteMany({ taskId: id });

    if ((global as any).io) {
      (global as any).io.emit("task:deleted", { _id: id });
    }

    return NextResponse.json({ success: true, message: "Task deleted successfully" });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Failed to delete task" }, { status: 500 });
  }
}
