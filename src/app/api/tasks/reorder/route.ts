import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Task from "@/models/task.model";

export async function PUT(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();
    const { items } = body; // Array of { id, status, order }

    if (!Array.isArray(items)) {
      return NextResponse.json({ message: "Invalid payload: items array required" }, { status: 400 });
    }

    const bulkOps = items.map((item: { id: string; status: string; order: number }) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { $set: { status: item.status, order: item.order } },
      },
    }));

    if (bulkOps.length > 0) {
      await Task.bulkWrite(bulkOps);
    }

    if ((global as any).io) {
      (global as any).io.emit("task:moved", { items });
    }

    return NextResponse.json({ success: true, message: "Tasks reordered successfully" });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Failed to reorder tasks" }, { status: 500 });
  }
}
