import { useQuery } from "@tanstack/react-query";
import { fetchTasks } from "@/features/tasks/api/tasks.service";

export const taskKeys = {
  all: ["tasks"] as const,
};

export function useTasksQuery() {
  return useQuery({
    queryKey: taskKeys.all,
    queryFn: fetchTasks,
  });
}
