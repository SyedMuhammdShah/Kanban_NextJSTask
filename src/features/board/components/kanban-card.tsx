"use client";

import { useState } from "react";
import { Draggable } from "@hello-pangea/dnd";
import { useDeleteTaskMutation } from "@/features/tasks/api/tasks.mutations";
import { formatRelativeTime } from "@/lib/date-utils";
import { useToast } from "@/providers/toast-provider";
import { getAvatarUrl } from "@/lib/avatar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface KanbanCardProps {
  task: TaskItem;
  index: number;
  onEdit: (task: TaskItem) => void;
}

export default function KanbanCard({ task, index, onEdit }: KanbanCardProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const deleteMutation = useDeleteTaskMutation();
  const { toast } = useToast();

  function handleDeleteClick(e: React.MouseEvent) {
    e.stopPropagation();
    setIsDeleteDialogOpen(true);
  }

  function handleConfirmDelete() {
    deleteMutation.mutate(task._id, {
      onSuccess: () => {
        toast.info("Task Deleted", `"${task.title}" was removed`);
        setIsDeleteDialogOpen(false);
      },
      onError: () => {
        toast.error("Delete Failed", "Failed to delete task");
        setIsDeleteDialogOpen(false);
      },
    });
  }

  // Priority badge styling helper
  const getBadgeStyle = () => {
    if (task.status === "done") {
      return { bg: "bg-[#00855B]", text: "text-[#F5FFF6]", label: "COMPLETED" };
    }
    const priority = task.priority || "low";
    switch (priority) {
      case "urgent":
        return { bg: "bg-[#FFDAD6]", text: "text-[#93000A]", label: "URGENT" };
      case "high":
        return { bg: "bg-[#FFDCC6]", text: "text-[#8C3400]", label: "HIGH" };
      case "medium":
        return { bg: "bg-[#D8E2FF]", text: "text-[#004395]", label: "MEDIUM" };
      case "low":
      default:
        return { bg: "bg-[#E2E8F0]", text: "text-[#424754]", label: "LOW" };
    }
  };

  const badge = getBadgeStyle();
  const assigneeAvatar = getAvatarUrl(task.assignedTo?.photoURL, task.assignedTo?.displayName);

  return (
    <>
      <Draggable draggableId={String(task._id)} index={index}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            onClick={(e) => {
              // Prevent opening drawer if user is actively dragging the card
              if (snapshot.isDragging) return;
              onEdit(task);
            }}
            className={`group flex w-full flex-col justify-between rounded-lg border border-[#C2C6D6] bg-white p-4 shadow-[0px_1px_3px_rgba(0,0,0,0.08)] transition-all hover:border-[#0058BE] hover:shadow-md cursor-grab active:cursor-grabbing select-none ${
              snapshot.isDragging ? "rotate-2 shadow-2xl ring-2 ring-[#0058BE] z-50 opacity-95" : ""
            } ${task.status === "done" ? "opacity-80" : ""}`}
          >
            {/* Top Priority Badge & Delete Trash Icon */}
            <div className="flex items-center justify-between pb-2">
              <span
                className={`rounded px-2 py-0.5 font-['Inter'] text-[10px] font-bold tracking-[0.5px] uppercase ${badge.bg} ${badge.text}`}
              >
                {badge.label}
              </span>

              <button
                type="button"
                onClick={handleDeleteClick}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-[#727785] hover:text-red-600 rounded-md hover:bg-red-50"
                title="Delete task"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>

            {/* Task Title */}
            <h4
              className={`font-['Inter'] text-[14px] font-bold leading-5 text-[#141B2B] ${
                task.status === "done" ? "line-through text-[#424754]" : ""
              }`}
            >
              {task.title}
            </h4>

            {/* Task Description */}
            {task.description && (
              <p className="mt-1 line-clamp-2 font-['Inter'] text-[14px] leading-5 text-[#424754]">
                {task.description}
              </p>
            )}

            {/* Card Footer Meta */}
            <div className="mt-3 flex items-center justify-between pt-2 border-t border-[#F1F3FF] gap-2">
              {/* Assignee Avatar */}
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-white ring-1 ring-[#C2C6D6] overflow-hidden">
                  <img
                    src={assigneeAvatar}
                    alt={task.assignedTo?.displayName || "Assignee"}
                    className="h-full w-full rounded-full object-cover"
                    onError={(e) => {
                      const target = e.currentTarget;
                      target.onerror = null;
                      target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(task.assignedTo?.displayName || "User")}&background=0058BE&color=fff&bold=true`;
                    }}
                  />
                </div>
                <span className="font-['Inter'] text-[11px] font-medium text-[#424754] truncate max-w-[90px]">
                  {task.assignedTo?.displayName}
                </span>
              </div>

              {/* Comment Icon Only & Relative Date Meta */}
              <div className="flex items-center gap-2 text-[#424754] shrink-0">
                <div className="flex items-center text-[#727785] hover:text-[#141B2B] transition-colors" title="Comments">
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 01-2-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                  </svg>
                </div>

                <span suppressHydrationWarning className="font-['Inter'] text-[11px] font-medium text-[#727785] whitespace-nowrap">
                  {formatRelativeTime(task.createdAt)}
                </span>
              </div>
            </div>
          </div>
        )}
      </Draggable>

      {/* Card Delete Confirmation Shadcn AlertDialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Task?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{task.title}&quot;? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={(e) => e.stopPropagation()}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.stopPropagation();
                handleConfirmDelete();
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
