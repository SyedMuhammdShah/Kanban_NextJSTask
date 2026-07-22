"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DragDropContext, DropResult } from "@hello-pangea/dnd";
import { useQueryClient } from "@tanstack/react-query";
import { useTasksQuery, taskKeys } from "@/features/tasks/api/tasks.queries";
import { useReorderTasksMutation } from "@/features/tasks/api/tasks.mutations";
import { useBoardSocket } from "@/features/board/hooks/use-board-socket";
import KanbanColumn from "./kanban-column";
import KanbanSkeleton from "./kanban-skeleton";
import TaskModal from "@/features/tasks/components/task-modal";
import TaskDrawer from "@/features/tasks/components/task-drawer";
import Navbar from "@/components/shared/navbar";
import { useToast } from "@/providers/toast-provider";

const COLUMNS: { id: "todo" | "in_progress" | "done"; title: string; dotColor: string }[] = [
  { id: "todo", title: "Todo", dotColor: "bg-[#727785]" },
  { id: "in_progress", title: "In Progress", dotColor: "bg-[#0058BE]" },
  { id: "done", title: "Done", dotColor: "bg-[#006947]" },
];

// Helper to normalize task status safely
function normalizeStatus(status?: string): "todo" | "in_progress" | "done" {
  if (!status) return "todo";
  if (status === "done") return "done";
  if (status === "in_progress" || status === "inprogress") return "in_progress";
  return "todo";
}

export default function KanbanBoard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTaskId = searchParams.get("taskId");
  const queryClient = useQueryClient();

  const [isMounted, setIsMounted] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<TaskItem | null>(null);
  const [defaultStatus, setDefaultStatus] = useState<"todo" | "in_progress" | "done">("todo");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileActiveColumn, setMobileActiveColumn] = useState<"todo" | "in_progress" | "done">("todo");
  const [isDesktop, setIsDesktop] = useState(false);

  const { toast } = useToast();
  useBoardSocket();
  const { data, isLoading, isError } = useTasksQuery();
  const rawTasks = data?.tasks || [];
  const countsByStatus = data?.countsByStatus || { todo: 0, in_progress: 0, done: 0 };

  const reorderMutation = useReorderTasksMutation();
  const [localTasks, setLocalTasks] = useState<TaskItem[]>([]);

  useEffect(() => {
    setIsMounted(true);

    // Track lg breakpoint (1024px) to conditionally render desktop vs mobile board.
    // This prevents duplicate droppableIds which break @hello-pangea/dnd drag-and-drop.
    const mql = window.matchMedia("(min-width: 1024px)");
    setIsDesktop(mql.matches);
    const handleResize = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mql.addEventListener("change", handleResize);

    const handleOpenModal = () => handleOpenCreateModal("todo");
    window.addEventListener("open-create-task-modal", handleOpenModal);
    return () => {
      mql.removeEventListener("change", handleResize);
      window.removeEventListener("open-create-task-modal", handleOpenModal);
    };
  }, []);

  // Sync rawTasks to local state using robust ID Map comparison
  useEffect(() => {
    if (!rawTasks) return;
    setLocalTasks((prev) => {
      if (prev.length !== rawTasks.length) return rawTasks;
      const prevMap = new Map(prev.map((t) => [String(t._id), t]));
      const isDifferent = rawTasks.some((rt) => {
        const pt = prevMap.get(String(rt._id));
        return (
          !pt ||
          normalizeStatus(pt.status) !== normalizeStatus(rt.status) ||
          pt.order !== rt.order ||
          pt.title !== rt.title ||
          pt.updatedAt !== rt.updatedAt
        );
      });
      return isDifferent ? rawTasks : prev;
    });
  }, [rawTasks]);

  // Open task drawer if URL contains ?taskId=<id>
  const drawerTask = localTasks.find((t) => String(t._id) === String(activeTaskId)) || null;

  if (!isMounted) {
    return (
      <div className="flex min-h-screen w-full flex-col bg-[#F9F9FF] font-sans antialiased">
        <Navbar searchQuery="" onSearchChange={() => {}} />
        <main className="flex flex-1 flex-col p-4 md:p-6 gap-6">
          <KanbanSkeleton />
        </main>
      </div>
    );
  }

  function handleOpenCreateModal(status: "todo" | "in_progress" | "done" = "todo") {
    setSelectedTask(null);
    setDefaultStatus(status);
    setIsModalOpen(true);
  }

  function handleOpenEditModal(task: TaskItem) {
    setSelectedTask(task);
    setIsModalOpen(true);
  }

  function handleOpenTaskDrawer(task: TaskItem) {
    router.push(`/dashboard?taskId=${task._id}`);
  }

  function handleCloseTaskDrawer() {
    router.push("/dashboard");
  }

  function onDragEnd(result: DropResult) {
    const { destination, source, draggableId } = result;

    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) {
      return;
    }

    const sourceColId = normalizeStatus(source.droppableId);
    const destColId = normalizeStatus(destination.droppableId);

    const allTasks = localTasks.map((t) => ({ ...t }));
    const targetTask = allTasks.find((t) => String(t._id) === String(draggableId));

    if (!targetTask) return;

    // Group all non-dragged items into column arrays
    const columnLists: Record<"todo" | "in_progress" | "done", TaskItem[]> = {
      todo: [],
      in_progress: [],
      done: [],
    };

    allTasks.forEach((t) => {
      if (String(t._id) !== String(draggableId)) {
        const colKey = normalizeStatus(t.status);
        columnLists[colKey].push(t);
      }
    });

    // Sort items within each column by order index
    columnLists.todo.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    columnLists.in_progress.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    columnLists.done.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

    // Update target task's status
    targetTask.status = destColId;

    // Insert target task at exact destination index into target column list
    columnLists[destColId].splice(destination.index, 0, targetTask);

    // Re-index order field for all items across all columns
    const finalTasks: TaskItem[] = [];
    const reorderPayload: ReorderTaskItem[] = [];
    const updatedCounts = { ...countsByStatus };

    COLUMNS.forEach((col) => {
      columnLists[col.id].forEach((item, idx) => {
        item.order = idx;
        item.status = col.id;
        finalTasks.push(item);
        reorderPayload.push({
          id: String(item._id),
          status: col.id,
          order: idx,
        });
      });
      updatedCounts[col.id] = columnLists[col.id].length;
    });

    // Optimistically update local state & React Query cache for 0ms latency
    setLocalTasks(finalTasks);
    queryClient.setQueryData(taskKeys.all, (old: any) => {
      if (!old) return { success: true, tasks: finalTasks, countsByStatus: updatedCounts };
      return { ...old, tasks: finalTasks, countsByStatus: updatedCounts };
    });

    // Dispatch background API mutation
    reorderMutation.mutate(reorderPayload);

    if (sourceColId !== destColId) {
      const destTitle = COLUMNS.find((c) => c.id === destColId)?.title || destColId;
      toast.success("Task Moved", `"${targetTask.title}" moved to ${destTitle}`);
    }
  }

  const filteredTasks = localTasks.filter((t) =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.assignedTo?.displayName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-[#F9F9FF] font-sans antialiased">
      {/* Top Navigation Bar */}
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />

      {/* Main Board Canvas */}
      <main className="flex flex-1 flex-col p-3 sm:p-4 md:p-6 gap-4 sm:gap-6">
        {/* Board Header Container */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 bg-white p-3.5 sm:p-4 md:p-0 rounded-xl border sm:border-none border-[#E2E8F0] shadow-xs sm:shadow-none">
          <div>
            <span className="font-['Inter'] text-[11px] sm:text-[12px] font-medium tracking-[0.6px] uppercase text-[#0058BE] block mb-0.5">
              WORKSPACE BOARD
            </span>
            <h1 className="font-['Inter'] text-[18px] sm:text-[20px] md:text-[24px] font-semibold leading-[24px] sm:leading-[28px] md:leading-[32px] tracking-[-0.48px] text-[#141B2B]">
              Project Board
            </h1>
            <p className="mt-0.5 sm:mt-1 font-['Inter'] text-[12px] sm:text-[13px] md:text-[14px] leading-5 text-[#424754]">
              Manage tasks and track team progress.
            </p>
          </div>

          {/* Action Control Buttons */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="flex h-9 items-center gap-1.5 sm:gap-2 rounded-lg border border-[#C2C6D6] bg-[#DCE2F3] sm:bg-white px-2.5 sm:px-3 font-['Inter'] text-[12px] sm:text-[13px] font-medium text-[#5E6572] sm:text-[#141B2B] hover:bg-slate-100"
              >
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                <span>Filter</span>
              </button>

              <button
                type="button"
                className="flex h-9 items-center gap-1.5 sm:gap-2 rounded-lg border border-[#C2C6D6] bg-white px-2.5 sm:px-3 font-['Inter'] text-[12px] sm:text-[13px] font-medium text-[#141B2B] hover:bg-slate-50"
              >
                <svg className="h-3.5 w-3.5 text-[#141B2B]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
                </svg>
                <span>Sort</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleOpenCreateModal("todo")}
              className="flex h-9 items-center gap-1.5 sm:gap-2 rounded-lg bg-[#0058BE] px-3 sm:px-4 font-['Inter'] text-[12px] sm:text-[13px] font-bold text-white shadow-xs hover:bg-[#0048a0] active:scale-[0.99]"
            >
              <svg className="h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              <span>Create Task</span>
            </button>
          </div>
        </div>

        {/* Mobile Fixed 3 Column Tabs */}
        {!isDesktop && (
          <div className="flex w-full items-center border-b border-[#C2C6D6] bg-white rounded-xl p-1 shadow-xs mb-1 sm:mb-2">
            {COLUMNS.map((col) => {
              const displayCount = countsByStatus[col.id] ?? 0;
              const isActive = mobileActiveColumn === col.id;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setMobileActiveColumn(col.id)}
                  className={`flex flex-1 items-center justify-center gap-1.5 py-2 px-1 font-['Inter'] text-[11px] xs:text-[12px] sm:text-[13px] font-semibold transition-all rounded-lg truncate ${
                    isActive
                      ? "bg-[#0058BE] text-white shadow-xs"
                      : "text-[#424754] hover:text-[#141B2B]"
                  }`}
                >
                  <span className="truncate">{col.title}</span>
                  <span
                    className={`flex h-4.5 min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] sm:text-[11px] font-bold shrink-0 ${
                      isActive ? "bg-white text-[#0058BE]" : "bg-[#2170E4] text-white"
                    }`}
                  >
                    {displayCount}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading && <KanbanSkeleton />}

        {/* Error Alert */}
        {isError && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-sm font-medium text-red-600">
            Failed to load tasks. Please verify your MongoDB connection in .env.local.
          </div>
        )}

        {/* Board Canvas */}
        {!isLoading && !isError && (
          <DragDropContext onDragEnd={onDragEnd}>
            {/* Conditional rendering prevents duplicate droppableIds between desktop/mobile views */}
            {isDesktop ? (
              /* Desktop View (Single Horizontal Board Layout with 3 Fixed Columns) */
              <div className="flex gap-4 lg:gap-6 pb-8 items-start overflow-x-auto">
                {COLUMNS.map((col) => {
                  const columnTasks = filteredTasks
                    .filter((t) => normalizeStatus(t.status) === col.id)
                    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

                  return (
                    <KanbanColumn
                      key={col.id}
                      id={col.id}
                      title={col.title}
                      tasks={columnTasks}
                      totalCount={countsByStatus[col.id] ?? 0}
                      dotColor={col.dotColor}
                      onAddTask={handleOpenCreateModal}
                      onEditTask={handleOpenTaskDrawer}
                    />
                  );
                })}
              </div>
            ) : (
              /* Mobile View (Single Column View for Selected Tab) */
              <div className="flex flex-col w-full pb-8">
                {COLUMNS.filter((c) => c.id === mobileActiveColumn).map((col) => {
                  const columnTasks = filteredTasks
                    .filter((t) => normalizeStatus(t.status) === col.id)
                    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

                  return (
                    <KanbanColumn
                      key={col.id}
                      id={col.id}
                      title={col.title}
                      tasks={columnTasks}
                      totalCount={countsByStatus[col.id] ?? 0}
                      dotColor={col.dotColor}
                      onAddTask={handleOpenCreateModal}
                      onEditTask={handleOpenTaskDrawer}
                    />
                  );
                })}
              </div>
            )}
          </DragDropContext>
        )}
      </main>

      {/* Floating Action Button */}
      <button
        type="button"
        onClick={() => handleOpenCreateModal(mobileActiveColumn)}
        className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-40 flex h-[50px] w-[50px] sm:h-[56px] sm:w-[56px] items-center justify-center rounded-full bg-[#0058BE] text-white shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.15)] transition-transform hover:scale-105 active:scale-95"
        title="Quick Create Task"
      >
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
      </button>

      {/* Task Create / Edit Modal */}
      <TaskModal
        task={selectedTask}
        defaultStatus={defaultStatus}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      {/* URL Parameter Driven Task Details Side Drawer */}
      <TaskDrawer
        task={drawerTask}
        isOpen={Boolean(drawerTask)}
        onClose={handleCloseTaskDrawer}
        onEditRequest={(t) => handleOpenEditModal(t)}
      />
    </div>
  );
}
