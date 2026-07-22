"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useCreateTaskMutation, useUpdateTaskMutation } from "@/features/tasks/api/tasks.mutations";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/providers/toast-provider";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";

interface TaskModalProps {
  task?: TaskItem | null;
  defaultStatus?: "todo" | "in_progress" | "done";
  isOpen: boolean;
  onClose: () => void;
}

export default function TaskModal({ task, defaultStatus = "todo", isOpen, onClose }: TaskModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"todo" | "in_progress" | "done">(defaultStatus);
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "urgent">("low");
  const [selectedUserUid, setSelectedUserUid] = useState("");

  const createMutation = useCreateTaskMutation();
  const updateMutation = useUpdateTaskMutation();

  const isPending = createMutation.isPending || updateMutation.isPending;
  const isEditing = Boolean(task);

  // Deduplicated & Cached React Query hook for /api/users/sync
  const { data: usersData } = useQuery({
    queryKey: ["users-sync"],
    queryFn: async () => {
      const res = await fetch("/api/users/sync");
      if (!res.ok) return { users: [] };
      return res.json();
    },
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });

  const usersList: User[] = usersData?.users || [];

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setStatus(task.status);
      setPriority(task.priority || "low");
      setSelectedUserUid(task.assignedTo?.uid || user?.uid || "");
    } else {
      setTitle("");
      setDescription("");
      setStatus(defaultStatus);
      setPriority("low");
      setSelectedUserUid(user?.uid || "");
    }
  }, [task, defaultStatus, user]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !user) return;

    const assignedUser = usersList.find((u) => u.uid === selectedUserUid) || {
      uid: user.uid,
      displayName: user.displayName || user.email.split("@")[0],
      photoURL: user.photoURL || "",
      email: user.email,
    };

    const taskUserPayload: TaskUser = {
      uid: assignedUser.uid,
      displayName: assignedUser.displayName,
      photoURL: assignedUser.photoURL || "",
      email: assignedUser.email,
    };

    const creatorPayload: TaskUser = {
      uid: user.uid,
      displayName: user.displayName || user.email.split("@")[0],
      photoURL: user.photoURL || "",
      email: user.email,
    };

    if (task) {
      updateMutation.mutate(
        {
          id: task._id,
          payload: {
            title: title.trim(),
            description: description.trim(),
            status,
            priority,
            assignedTo: taskUserPayload,
          },
        },
        {
          onSuccess: () => {
            toast.success("Task Updated", `"${title}" has been updated successfully`);
            onClose();
          },
          onError: () => {
            toast.error("Update Failed", "Failed to update task details");
          },
        }
      );
    } else {
      createMutation.mutate(
        {
          title: title.trim(),
          description: description.trim(),
          status,
          priority,
          assignedTo: taskUserPayload,
          createdBy: creatorPayload,
        },
        {
          onSuccess: () => {
            toast.success("Task Created", `"${title}" added to ${status.replace("_", " ")}`);
            onClose();
          },
          onError: () => {
            toast.error("Creation Failed", "Failed to create new task");
          },
        }
      );
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="w-full max-w-[600px] sm:w-[600px] max-h-[90vh] overflow-y-auto no-scrollbar p-0 border-none rounded-xl shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)] bg-white font-sans">
        {/* Modal Header (81px Height per Figma Spec) */}
        <div className="flex h-[60px] sm:h-[81px] w-full items-center justify-between border-b border-[#C2C6D6] px-4 sm:px-8 py-4 sm:py-6">
          <h2 className="font-['Inter'] text-[20px] sm:text-[24px] font-semibold leading-[28px] sm:leading-[32px] tracking-[-0.48px] text-[#141B2B]">
            {isEditing ? "Edit Task" : "Create Task"}
          </h2>
        </div>

        {/* Modal Body (Form Container per Figma Spec) */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 sm:gap-6 p-4 sm:p-8 bg-[#FFFFFF] no-scrollbar">
          {/* Task Title */}
          <div className="flex flex-col gap-1.5 w-full">
            <Label className="font-['Inter'] text-[13px] font-semibold tracking-[0.13px] text-[#141B2B]">
              Task Title
            </Label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Update system documentation"
              className="h-[38px] w-full rounded-lg border border-[#C2C6D6] bg-[#F9F9FF] px-4 font-['Inter'] text-[14px] text-[#141B2B] placeholder-[#6B7280] outline-none focus:border-[#0058BE]"
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5 w-full">
            <Label className="font-['Inter'] text-[13px] font-semibold tracking-[0.13px] text-[#141B2B]">
              Description
            </Label>
            <Textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide details about this task..."
              className="h-[98px] min-h-[98px] w-full rounded-lg border border-[#C2C6D6] bg-[#F9F9FF] p-3 font-['Inter'] text-[14px] text-[#141B2B] placeholder-[#6B7280] outline-none focus:border-[#0058BE] no-scrollbar"
            />
          </div>

          {/* Status & Priority Row (256px each per Figma Spec) */}
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 w-full">
            {/* Status Dropdown */}
            <div className="flex flex-1 flex-col gap-1.5 w-full">
              <Label className="font-['Inter'] text-[13px] font-semibold tracking-[0.13px] text-[#141B2B]">
                Status
              </Label>
              <Select value={status} onValueChange={(val) => setStatus(val as any)}>
                <SelectTrigger className="h-[38px] w-full rounded-lg border border-[#C2C6D6] bg-[#F9F9FF] px-4 font-['Inter'] text-[14px] text-[#141B2B]">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todo">To Do</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Priority Dropdown */}
            <div className="flex flex-1 flex-col gap-1.5 w-full">
              <Label className="font-['Inter'] text-[13px] font-semibold tracking-[0.13px] text-[#141B2B]">
                Priority
              </Label>
              <Select value={priority} onValueChange={(val) => setPriority(val as any)}>
                <SelectTrigger className="h-[38px] w-full rounded-lg border border-[#C2C6D6] bg-[#F9F9FF] px-4 font-['Inter'] text-[14px] text-[#141B2B]">
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Assignee Dropdown (536px Full Width per Figma Spec) */}
          <div className="flex flex-col gap-1.5 w-full">
            <Label className="font-['Inter'] text-[13px] font-semibold tracking-[0.13px] text-[#141B2B]">
              Assignee
            </Label>
            <Select value={selectedUserUid} onValueChange={(val) => setSelectedUserUid(val)}>
              <SelectTrigger className="h-[38px] w-full rounded-lg border border-[#C2C6D6] bg-[#F9F9FF] px-4 font-['Inter'] text-[14px] text-[#141B2B]">
                <SelectValue placeholder="Unassigned" />
              </SelectTrigger>
              <SelectContent>
                {usersList.map((u) => (
                  <SelectItem key={u.uid} value={u.uid}>
                    {u.displayName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Modal Footer (84px Height, #E9EDFF Background per Figma Spec) */}
          <div className="-mx-4 sm:-mx-8 -mb-4 sm:-mb-8 mt-2 flex h-[70px] sm:h-[84px] items-center justify-end gap-3 sm:gap-4 bg-[#E9EDFF] px-4 sm:px-8 rounded-b-xl">
            <button
              type="button"
              onClick={onClose}
              className="flex h-[36px] items-center justify-center rounded-lg border border-[#C2C6D6] bg-[#F9F9FF] px-4 sm:px-6 font-['Inter'] text-[13px] font-medium tracking-[0.13px] text-[#424754] hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex h-[36px] min-w-[110px] sm:min-w-[124px] items-center justify-center rounded-lg bg-[#0058BE] px-4 sm:px-6 font-['Inter'] text-[13px] font-medium tracking-[0.13px] text-white shadow-xs hover:bg-[#0048a0] transition-colors disabled:opacity-50"
            >
              {isPending ? (
                <Spinner size={16} className="text-white" />
              ) : isEditing ? (
                "Save Changes"
              ) : (
                "Create Task"
              )}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
