import { Suspense } from "react";
import KanbanBoard from "@/features/board/components/kanban-board";
import KanbanSkeleton from "@/features/board/components/kanban-skeleton";

export default function DashboardPage() {
  return (
    <Suspense fallback={<KanbanSkeleton />}>
      <KanbanBoard />
    </Suspense>
  );
}
