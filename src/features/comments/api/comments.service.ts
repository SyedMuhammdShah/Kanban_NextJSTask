import axiosInstance from "@/lib/axios";

export async function fetchComments(taskId: string): Promise<CommentItem[]> {
  const { data } = await axiosInstance.get(`/tasks/${taskId}/comments`);
  return data.comments || [];
}

export async function addComment(taskId: string, author: CommentAuthor, content: string): Promise<CommentItem> {
  const { data } = await axiosInstance.post(`/tasks/${taskId}/comments`, { author, content });
  return data.comment;
}

export async function updateComment(commentId: string, content: string): Promise<CommentItem> {
  const { data } = await axiosInstance.put(`/comments/${commentId}`, { content });
  return data.comment;
}

export async function deleteComment(commentId: string): Promise<void> {
  await axiosInstance.delete(`/comments/${commentId}`);
}
