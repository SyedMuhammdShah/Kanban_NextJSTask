import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Task from "@/models/task.model";
import { verifyAuth } from "@/lib/auth-guard";
import { z } from "zod";

const reorderSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      status: z.enum(["todo", "in_progress", "done"]),
      order: z.number(),
    })
  ),
});

export async function PUT(request: Request) {
  try {
    const authUser = await verifyAuth(request);
    if (!authUser) {
      return NextResponse.json({ message: "Unauthorized. Please log in." }, { status: 401 });
    }

    await connectToDatabase();
    const body = await request.json();

    const validation = reorderSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ message: "Invalid reorder payload: items array required" }, { status: 400 });
    }

    const { items } = validation.data;

    const bulkOps = items.map((item) => ({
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
