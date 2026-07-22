import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Task from "@/models/task.model";
import { verifyAuth } from "@/lib/auth-guard";
import { z } from "zod";

const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required").max(150),
  description: z.string().min(1, "Description is required"),
  status: z.enum(["todo", "in_progress", "done"]).optional().default("todo"),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional().default("low"),
  assignedTo: z.object({
    uid: z.string(),
    displayName: z.string(),
    photoURL: z.string().optional().default(""),
    email: z.string().optional().default(""),
  }),
  createdBy: z.object({
    uid: z.string(),
    displayName: z.string(),
    photoURL: z.string().optional().default(""),
    email: z.string().optional().default(""),
  }).optional(),
});

export async function GET() {
  try {
    await connectToDatabase();
    const tasks = await Task.find({}).sort({ status: 1, order: 1, createdAt: 1 });

    // Aggregate column counts directly in MongoDB for maximum backend performance
    const countsArray = await Task.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);

    const countsByStatus: Record<string, number> = {
      todo: 0,
      in_progress: 0,
      done: 0,
    };

    countsArray.forEach((item) => {
      if (item._id && countsByStatus.hasOwnProperty(item._id)) {
        countsByStatus[item._id] = item.count;
      }
    });

    return NextResponse.json({
      success: true,
      tasks,
      countsByStatus,
    });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Failed to fetch tasks" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const authUser = await verifyAuth(request);
    if (!authUser) {
      return NextResponse.json({ message: "Unauthorized. Please log in." }, { status: 401 });
    }

    await connectToDatabase();
    const body = await request.json();

    const validation = createTaskSchema.safeParse(body);
    if (!validation.success) {
      const errorMessage = validation.error.issues[0]?.message || "Invalid task data";
      return NextResponse.json({ message: errorMessage }, { status: 400 });
    }

    const { title, description, assignedTo, status, priority } = validation.data;

    const creatorPayload = validation.data.createdBy || {
      uid: authUser.uid,
      displayName: authUser.displayName,
      photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(authUser.displayName)}&background=0058BE&color=fff&bold=true`,
      email: authUser.email,
    };

    // Get max order in target status column
    const highestTask = await Task.findOne({ status }).sort({ order: -1 }).select("order");
    const nextOrder = highestTask ? highestTask.order + 1 : 0;

    const newTask = await Task.create({
      title,
      description,
      status,
      priority,
      order: nextOrder,
      assignedTo,
      createdBy: creatorPayload,
    });

    // Broadcast real-time socket event if socket server is initialized
    if ((global as any).io) {
      (global as any).io.emit("task:created", newTask);
    }

    return NextResponse.json({ success: true, task: newTask }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Failed to create task" }, { status: 500 });
  }
}
