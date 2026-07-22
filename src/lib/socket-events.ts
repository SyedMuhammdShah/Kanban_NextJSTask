export const SOCKET_EVENTS = {
  // ── Connection ──────────────────────────────────────────
  CONNECT: "connect",
  DISCONNECT: "disconnect",
  CONNECT_ERROR: "connect_error",

  // ── Task Events: Server <-> Client ─────────────────────
  TASK_CREATE: "task:create",
  TASK_CREATED: "task:created",
  TASK_UPDATE: "task:update",
  TASK_UPDATED: "task:updated",
  TASK_DELETE: "task:delete",
  TASK_DELETED: "task:deleted",
  TASK_MOVE: "task:move",
  TASK_MOVED: "task:moved",

  // ── Comment Events: Server <-> Client ──────────────────
  COMMENT_ADD: "comment:add",
  COMMENT_ADDED: "comment:added",
  COMMENT_UPDATE: "comment:update",
  COMMENT_UPDATED: "comment:updated",
  COMMENT_DELETE: "comment:delete",
  COMMENT_DELETED: "comment:deleted",
} as const;
