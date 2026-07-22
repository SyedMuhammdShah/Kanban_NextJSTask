import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Task from "@/models/task.model";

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
    await connectToDatabase();
    const body = await request.json();
    const { title, description, assignedTo, createdBy, status = "todo", priority = "low" } = body;

    if (!title || !description || !assignedTo || !createdBy) {
      return NextResponse.json({ message: "Missing required task fields" }, { status: 400 });
    }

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
      createdBy,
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
