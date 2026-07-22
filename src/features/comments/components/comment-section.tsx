"use client";

import { useState } from "react";
import { useCommentsQuery } from "@/features/comments/api/comments.queries";
import {
  useAddCommentMutation,
  useUpdateCommentMutation,
  useDeleteCommentMutation,
} from "@/features/comments/api/comments.mutations";
import { useAuth } from "@/hooks/use-auth";
import { Spinner } from "@/components/ui/spinner";

interface CommentSectionProps {
  taskId: string;
}

export default function CommentSection({ taskId }: CommentSectionProps) {
  const { user } = useAuth();
  const { data: comments = [], isLoading } = useCommentsQuery(taskId);
  const addMutation = useAddCommentMutation(taskId);
  const updateMutation = useUpdateCommentMutation(taskId);
  const deleteMutation = useDeleteCommentMutation(taskId);

  const [newComment, setNewComment] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");

  function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!newComment.trim() || !user) return;

    addMutation.mutate(
      {
        author: {
          uid: user.uid,
          displayName: user.displayName || user.email.split("@")[0],
          photoURL: user.photoURL || "",
        },
        content: newComment.trim(),
      },
      {
        onSuccess: () => setNewComment(""),
      }
    );
  }

  function handleSaveEdit(commentId: string) {
    if (!editingText.trim()) return;
    updateMutation.mutate(
      { commentId, content: editingText.trim() },
      {
        onSuccess: () => setEditingId(null),
      }
    );
  }

  return (
    <div className="flex flex-col gap-4 pt-4 border-t border-zinc-100 font-sans">
      <h4 className="font-['Inter'] text-sm font-semibold text-[#141B2B]">Comments</h4>

      {/* Add Comment Input */}
      {user ? (
        <form onSubmit={handleAddComment} className="flex gap-2">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 h-9 rounded-lg border border-[#C2C6D6] bg-white px-3 text-xs text-[#141B2B] placeholder-[#727785] outline-none focus:border-[#0058BE]"
          />
          <button
            type="submit"
            disabled={addMutation.isPending || !newComment.trim()}
            className="flex h-9 px-4 items-center justify-center rounded-lg bg-[#0058BE] text-xs font-semibold text-white hover:bg-[#0048a0] disabled:opacity-50 min-w-[60px]"
          >
            {addMutation.isPending ? <Spinner size={14} className="text-white" /> : "Post"}
          </button>
        </form>
      ) : (
        <p className="text-xs text-[#727785]">Log in to comment.</p>
      )}

      {/* Comments List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-6">
          <Spinner size={22} className="text-[#0058BE]" />
        </div>
      ) : comments.length === 0 ? (
        <p className="text-xs text-[#727785] italic">No comments yet. Be the first to comment!</p>
      ) : (
        <div className="flex flex-col gap-3 max-h-60 overflow-y-auto pr-1">
          {comments.map((comment) => {
            const isOwner = user?.uid === comment.author.uid;
            const formattedDate = new Date(comment.createdAt).toLocaleString([], {
              dateStyle: "short",
              timeStyle: "short",
            });

            return (
              <div key={comment._id} className="flex gap-3 p-3 rounded-lg bg-zinc-50 border border-zinc-100">
                <img
                  src={comment.author.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.author.displayName}`}
                  alt={comment.author.displayName}
                  className="h-7 w-7 rounded-full object-cover shrink-0"
                />
                <div className="flex-1 flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="font-['Inter'] text-xs font-semibold text-[#141B2B]">
                      {comment.author.displayName}
                    </span>
                    <span className="font-['Inter'] text-[10px] text-[#727785]">{formattedDate}</span>
                  </div>

                  {editingId === comment._id ? (
                    <div className="flex gap-2 mt-1">
                      <input
                        type="text"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        className="flex-1 h-7 rounded border border-[#C2C6D6] px-2 text-xs"
                      />
                      <button
                        onClick={() => handleSaveEdit(comment._id)}
                        disabled={updateMutation.isPending}
                        className="flex items-center px-2 text-xs font-medium text-[#0058BE]"
                      >
                        {updateMutation.isPending ? <Spinner size={12} className="text-[#0058BE]" /> : "Save"}
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="px-2 text-xs text-zinc-500"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <p className="font-['Inter'] text-xs text-[#424754] leading-relaxed">
                      {comment.content}
                    </p>
                  )}

                  {isOwner && editingId !== comment._id && (
                    <div className="flex gap-3 text-[11px] font-medium pt-1">
                      <button
                        onClick={() => {
                          setEditingId(comment._id);
                          setEditingText(comment.content);
                        }}
                        className="text-[#0058BE] hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteMutation.mutate(comment._id)}
                        disabled={deleteMutation.isPending}
                        className="text-red-500 hover:underline flex items-center gap-1"
                      >
                        {deleteMutation.isPending ? <Spinner size={10} className="text-red-500" /> : "Delete"}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
