import axiosInstance from "@/lib/axios";

export async function fetchTasks(): Promise<{ tasks: TaskItem[]; countsByStatus?: Record<string, number> }> {
  const { data } = await axiosInstance.get("/tasks");
  return {
    tasks: data.tasks || [],
    countsByStatus: data.countsByStatus,
  };
}

export async function createTask(payload: CreateTaskPayload): Promise<TaskItem> {
  const { data } = await axiosInstance.post("/tasks", payload);
  return data.task;
}

export async function updateTask(id: string, payload: UpdateTaskPayload): Promise<TaskItem> {
  const { data } = await axiosInstance.put(`/tasks/${id}`, payload);
  return data.task;
}

export async function deleteTask(id: string): Promise<void> {
  await axiosInstance.delete(`/tasks/${id}`);
}

export async function reorderTasks(items: ReorderTaskItem[]): Promise<void> {
  await axiosInstance.put("/tasks/reorder", { items });
}
