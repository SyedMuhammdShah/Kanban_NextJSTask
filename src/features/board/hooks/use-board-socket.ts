"use client";

import { useEffect } from "react";
import { useSocket } from "@/hooks/use-socket";
import { SOCKET_EVENTS } from "@/lib/socket-events";
import { useQueryClient } from "@tanstack/react-query";
import { taskKeys } from "@/features/tasks/api/tasks.queries";
import { useToast } from "@/providers/toast-provider";
import { useAuth } from "@/hooks/use-auth";

export function useBoardSocket() {
  const { socket, isConnected } = useSocket();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    if (!isConnected || !socket) return;

    function handleTaskCreated(data: any) {
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
      // Notify other users when a new task is created
      if (data && data.createdBy?.uid !== user?.uid) {
        const creator = data.createdBy?.displayName || "A teammate";
        toast.info("New Task Created", `${creator} created "${data.title || "a task"}"`);
      }
    }

    function handleTaskChange() {
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
    }

    function handleCommentAdded(data: any) {
      if (data?.taskId) {
        queryClient.invalidateQueries({ queryKey: ["comments", data.taskId] });
      } else {
        queryClient.invalidateQueries({ queryKey: ["comments"] });
      }

      // Notify other users when a comment is added
      if (data && data.author?.uid !== user?.uid) {
        const authorName = data.author?.displayName || "A user";
        const textSnippet = data.content ? `"${data.content}"` : "posted a comment";
        toast.info("New Comment", `${authorName}: ${textSnippet}`);
      }
    }

    function handleCommentChange(data: any) {
      if (data?.taskId) {
        queryClient.invalidateQueries({ queryKey: ["comments", data.taskId] });
      } else {
        queryClient.invalidateQueries({ queryKey: ["comments"] });
      }
    }

    socket.on(SOCKET_EVENTS.TASK_CREATED, handleTaskCreated);
    socket.on(SOCKET_EVENTS.TASK_UPDATED, handleTaskChange);
    socket.on(SOCKET_EVENTS.TASK_DELETED, handleTaskChange);
    socket.on(SOCKET_EVENTS.TASK_MOVED, handleTaskChange);

    socket.on(SOCKET_EVENTS.COMMENT_ADDED, handleCommentAdded);
    socket.on(SOCKET_EVENTS.COMMENT_UPDATED, handleCommentChange);
    socket.on(SOCKET_EVENTS.COMMENT_DELETED, handleCommentChange);

    return () => {
      socket.off(SOCKET_EVENTS.TASK_CREATED, handleTaskCreated);
      socket.off(SOCKET_EVENTS.TASK_UPDATED, handleTaskChange);
      socket.off(SOCKET_EVENTS.TASK_DELETED, handleTaskChange);
      socket.off(SOCKET_EVENTS.TASK_MOVED, handleTaskChange);

      socket.off(SOCKET_EVENTS.COMMENT_ADDED, handleCommentAdded);
      socket.off(SOCKET_EVENTS.COMMENT_UPDATED, handleCommentChange);
      socket.off(SOCKET_EVENTS.COMMENT_DELETED, handleCommentChange);
    };
  }, [isConnected, socket, user?.uid, toast, queryClient]);

  return { isConnected };
}
