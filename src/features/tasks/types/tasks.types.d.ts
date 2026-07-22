interface TaskUser {
  uid: string;
  displayName: string;
  photoURL: string;
  email: string;
}

interface TaskItem {
  _id: string;
  title: string;
  description: string;
  status: "todo" | "in_progress" | "done";
  priority?: "low" | "medium" | "high" | "urgent";
  order: number;
  assignedTo: TaskUser;
  createdBy: TaskUser;
  createdAt: string;
  updatedAt: string;
}

interface CreateTaskPayload {
  title: string;
  description: string;
  assignedTo: TaskUser;
  createdBy: TaskUser;
  status?: "todo" | "in_progress" | "done";
  priority?: "low" | "medium" | "high" | "urgent";
}

interface UpdateTaskPayload {
  title?: string;
  description?: string;
  status?: "todo" | "in_progress" | "done";
  priority?: "low" | "medium" | "high" | "urgent";
  assignedTo?: TaskUser;
}

interface ReorderTaskItem {
  id: string;
  status: "todo" | "in_progress" | "done";
  order: number;
}
