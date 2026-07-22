"use client";

import { useState } from "react";
import { useDeleteTaskMutation } from "@/features/tasks/api/tasks.mutations";
import CommentSection from "@/features/comments/components/comment-section";
import { useToast } from "@/providers/toast-provider";
import { formatRelativeTime } from "@/lib/date-utils";
import { getAvatarUrl } from "@/lib/avatar";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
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

interface TaskDrawerProps {
  task: TaskItem | null;
  isOpen: boolean;
  onClose: () => void;
  onEditRequest?: (task: TaskItem) => void;
}

export default function TaskDrawer({ task, isOpen, onClose, onEditRequest }: TaskDrawerProps) {
  const { toast } = useToast();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const deleteMutation = useDeleteTaskMutation();

  function handleShareLink() {
    if (!task) return;
    const url = `${window.location.origin}/dashboard?taskId=${task._id}`;
    navigator.clipboard.writeText(url);
    toast.success("Link Copied!", "Task link has been copied to your clipboard.");
  }

  function handleConfirmDelete() {
    if (!task) return;
    deleteMutation.mutate(task._id, {
      onSuccess: () => {
        toast.info("Task Deleted", `"${task.title}" has been deleted`);
        setIsDeleteDialogOpen(false);
        onClose();
      },
      onError: () => {
        toast.error("Delete Failed", "Unable to delete task. Please try again.");
        setIsDeleteDialogOpen(false);
      },
    });
  }

  const assigneeAvatar = getAvatarUrl(task?.assignedTo?.photoURL, task?.assignedTo?.displayName);
  const creatorAvatar = getAvatarUrl(task?.createdBy?.photoURL, task?.createdBy?.displayName || "Creator");

  // Status Badge Label & Colors
  const getStatusBadge = () => {
    if (!task) return { bg: "bg-[#727785]", text: "text-white", label: "TO DO" };
    switch (task.status) {
      case "done":
        return { bg: "bg-[#00855B]", text: "text-white", label: "DONE" };
      case "in_progress":
        return { bg: "bg-[#0058BE]", text: "text-white", label: "IN PROGRESS" };
      case "todo":
      default:
        return { bg: "bg-[#727785]", text: "text-white", label: "TO DO" };
    }
  };

  // Priority Badge Label & Colors
  const getPriorityBadge = () => {
    if (!task) return { bg: "bg-[#5E6572]", text: "text-white", label: "LOW" };
    const p = task.priority || "low";
    switch (p) {
      case "urgent":
        return { bg: "bg-[#93000A]", text: "text-white", label: "URGENT" };
      case "high":
        return { bg: "bg-[#8C3400]", text: "text-white", label: "HIGH" };
      case "medium":
        return { bg: "bg-[#004395]", text: "text-white", label: "MEDIUM" };
      case "low":
      default:
        return { bg: "bg-[#5E6572]", text: "text-white", label: "LOW" };
    }
  };

  const statusBadge = getStatusBadge();
  const priorityBadge = getPriorityBadge();

  return (
    <>
      {/* Shadcn UI Sheet Primitive */}
      <Sheet open={isOpen && Boolean(task)} onOpenChange={(open) => !open && onClose()}>
        <SheetContent>
          {task && (
            <>
              {/* Drawer Header (75px Height Figma Spec) */}
              <div className="flex h-[60px] sm:h-[75px] items-center justify-between border-b border-[#C2C6D6] bg-white px-4 sm:px-6">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#424754] transition-colors hover:bg-slate-100"
                    title="Close drawer"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <span className="font-['Inter'] text-[13px] font-semibold tracking-[0.13px] text-[#424754]">
                    Task Details
                  </span>
                </div>

                {/* Action Header Icons */}
                <div className="flex items-center gap-1 sm:gap-2">
                  {/* Share Link Button */}
                  <button
                    type="button"
                    onClick={handleShareLink}
                    className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[#424754] transition-colors hover:bg-slate-100"
                    title="Share Task Link"
                  >
                    <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                    </svg>
                  </button>

                  {/* Edit Button */}
                  {onEditRequest && (
                    <button
                      type="button"
                      onClick={() => onEditRequest(task)}
                      className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[#424754] transition-colors hover:bg-slate-100"
                      title="Edit Task"
                    >
                      <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                  )}

                  {/* Delete Button */}
                  <button
                    type="button"
                    onClick={() => setIsDeleteDialogOpen(true)}
                    className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[#BA1A1A] transition-colors hover:bg-red-50"
                    title="Delete Task"
                  >
                    <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Scrollable Content Canvas */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col gap-4 sm:gap-6 font-sans">
                {/* Main Title & Time Meta */}
                <div>
                  <h1 className="font-['Inter'] text-[20px] sm:text-[24px] font-bold leading-[26px] sm:leading-[30px] tracking-[-0.48px] text-[#141B2B]">
                    {task.title}
                  </h1>
                  <p suppressHydrationWarning className="mt-1.5 sm:mt-2 font-['Inter'] text-[12px] font-medium tracking-[0.24px] text-[#424754]">
                    Created {formatRelativeTime(task.createdAt)}
                  </p>
                </div>

                {/* Metadata Grid (Status & Priority Display Badges) */}
                <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 sm:gap-4">
                  {/* Status Column (Display Only) */}
                  <div className="flex flex-col gap-1.5 sm:gap-2">
                    <Label className="font-['Inter'] text-[12px] font-semibold text-[#727785]">Status</Label>
                    <div
                      className={`flex h-[38px] w-full items-center justify-center rounded-lg font-['Inter'] text-[13px] font-bold tracking-[0.5px] uppercase shadow-xs ${statusBadge.bg} ${statusBadge.text}`}
                    >
                      {statusBadge.label}
                    </div>
                  </div>

                  {/* Priority Column (Display Only) */}
                  <div className="flex flex-col gap-1.5 sm:gap-2">
                    <Label className="font-['Inter'] text-[12px] font-semibold text-[#727785]">Priority</Label>
                    <div
                      className={`flex h-[38px] w-full items-center justify-center rounded-lg font-['Inter'] text-[13px] font-bold tracking-[0.5px] uppercase shadow-xs ${priorityBadge.bg} ${priorityBadge.text}`}
                    >
                      {priorityBadge.label}
                    </div>
                  </div>
                </div>

                {/* User Metadata Grid (Assigned To & Created By) */}
                <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 sm:gap-4">
                  {/* Assigned To Row */}
                  <div className="flex flex-col gap-1.5 sm:gap-2">
                    <Label className="font-['Inter'] text-[12px] font-semibold text-[#727785]">Assigned To</Label>
                    <div className="flex h-[38px] items-center gap-2.5 rounded-lg border border-[#C2C6D6] bg-[#F1F3FF] px-3">
                      <img
                        src={assigneeAvatar}
                        alt={task.assignedTo?.displayName || "Assignee"}
                        className="h-6 w-6 rounded-full object-cover border border-white"
                        onError={(e) => {
                          const target = e.currentTarget;
                          target.onerror = null;
                          target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(task.assignedTo?.displayName || "User")}&background=0058BE&color=fff&bold=true`;
                        }}
                      />
                      <span className="font-['Inter'] text-[13px] font-semibold text-[#141B2B] truncate">
                        {task.assignedTo?.displayName}
                      </span>
                    </div>
                  </div>

                  {/* Created By Row */}
                  <div className="flex flex-col gap-1.5 sm:gap-2">
                    <Label className="font-['Inter'] text-[12px] font-semibold text-[#727785]">Created By</Label>
                    <div className="flex h-[38px] items-center gap-2.5 rounded-lg border border-[#C2C6D6] bg-[#F1F3FF] px-3">
                      <img
                        src={creatorAvatar}
                        alt={task.createdBy?.displayName || "Creator"}
                        className="h-6 w-6 rounded-full object-cover border border-white"
                        onError={(e) => {
                          const target = e.currentTarget;
                          target.onerror = null;
                          target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(task.createdBy?.displayName || "User")}&background=0058BE&color=fff&bold=true`;
                        }}
                      />
                      <span className="font-['Inter'] text-[13px] font-semibold text-[#141B2B] truncate">
                        {task.createdBy?.displayName || "User"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Description Card */}
                <div className="flex flex-col gap-2">
                  <Label className="font-['Inter'] text-[12px] font-semibold text-[#727785]">Description</Label>
                  <div className="rounded-xl border border-[#C2C6D6] bg-white p-4 font-['Inter'] text-[15px] leading-6 text-[#141B2B] whitespace-pre-wrap">
                    {task.description || "No description provided."}
                  </div>
                </div>

                {/* Comments Section */}
                <div className="pt-4 border-t border-[#C2C6D6]">
                  <CommentSection taskId={task._id} />
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Shadcn UI Confirmation AlertDialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Task?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{task?.title}&quot;? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
