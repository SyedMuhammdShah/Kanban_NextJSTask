"use client";

import { Droppable } from "@hello-pangea/dnd";
import KanbanCard from "./kanban-card";

interface KanbanColumnProps {
  id: "todo" | "in_progress" | "done";
  title: string;
  tasks: TaskItem[];
  totalCount?: number;
  dotColor: string;
  onAddTask: (status: "todo" | "in_progress" | "done") => void;
  onEditTask: (task: TaskItem) => void;
}

export default function KanbanColumn({
  id,
  title,
  tasks,
  totalCount = 0,
  dotColor,
  onAddTask,
  onEditTask,
}: KanbanColumnProps) {
  return (
    <div className="flex w-full lg:w-[320px] lg:min-w-[320px] lg:max-w-[320px] flex-col rounded-[12px] bg-[#E9EDFF] p-3.5 sm:p-4 font-sans border border-[#DCE2F3]">
      {/* Column Header */}
      <div className="flex items-center justify-between pb-4">
        <div className="flex items-center gap-2">
          {/* Status Dot */}
          <div className={`h-2.5 w-2.5 rounded-full ${dotColor}`} />

          {/* Title */}
          <h3 className="font-['Inter'] text-[14px] font-bold tracking-[0.13px] text-[#141B2B]">
            {title}
          </h3>

          {/* Count Badge (API Aggregated Count) */}
          <div className="ml-1 flex items-center justify-center rounded-full bg-[#E1E8FD] px-2.5 py-[2px]">
            <span className="font-['Inter'] text-[12px] font-bold tracking-[0.24px] text-[#0058BE]">
              {totalCount}
            </span>
          </div>
        </div>

        {/* Add Task Button */}
        <button
          type="button"
          onClick={() => onAddTask(id)}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-[#424754] transition-colors hover:bg-white hover:text-[#0058BE]"
          title="Add task"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {/* Droppable Task Container (Single Scroll Parent for @hello-pangea/dnd) */}
      <Droppable droppableId={id} type="TASK">
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex min-h-[350px] lg:min-h-[450px] flex-col gap-3 sm:gap-4 pr-1 transition-all ${
              snapshot.isDraggingOver ? "rounded-xl bg-[#0058BE]/10 p-2 ring-2 ring-[#0058BE]/40" : ""
            }`}
          >
            {tasks.map((task, index) => (
              <KanbanCard key={task._id} task={task} index={index} onEdit={onEditTask} />
            ))}
            {provided.placeholder}

            {tasks.length === 0 && !snapshot.isDraggingOver && (
              <div className="flex h-36 flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#C2C6D6] p-4 text-center">
                <p className="font-['Inter'] text-[13px] text-[#727785]">No tasks in {title.toLowerCase()}</p>
                <button
                  type="button"
                  onClick={() => onAddTask(id)}
                  className="mt-2 font-['Inter'] text-[13px] font-semibold text-[#0058BE] hover:underline"
                >
                  + Add task
                </button>
              </div>
            )}
          </div>
        )}
      </Droppable>
    </div>
  );
}
