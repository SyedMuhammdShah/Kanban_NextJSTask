import { useQuery } from "@tanstack/react-query";
import { fetchComments } from "@/features/comments/api/comments.service";

export const commentKeys = {
  byTask: (taskId: string) => ["comments", taskId] as const,
};

export function useCommentsQuery(taskId: string) {
  return useQuery({
    queryKey: commentKeys.byTask(taskId),
    queryFn: () => fetchComments(taskId),
    enabled: !!taskId,
  });
}
