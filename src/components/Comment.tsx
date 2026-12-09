"use client";

import { FormEvent, useId, useState } from "react";
import { createCommentAction } from "@/app/actions/comments/createCommentAction";
import { updateCommentAction } from "@/app/actions/comments/updateCommentAction";
import { deleteCommentAction } from "@/app/actions/comments/deleteCommentAction";
import { getInitials } from "@/components/ui/StatusBadge";
import FormError from "@/components/ui/FormError";

type Comment = {
  id: string;
  author: { id: string; name: string | null };
  content: string;
  createdAt: Date;
  updatedAt: Date;
};

type CommentsProps = {
  initialComments: Comment[];
  taskId: string;
  projectId: string;
  currentUser: { userId: string; name: string };
  onCommentsChange?: (comments: Comment[]) => void;
};

const formatDate = (date: Date | string) =>
  new Date(date).toLocaleString("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

export default function Comments({
  initialComments,
  taskId,
  projectId,
  currentUser,
  onCommentsChange,
}: CommentsProps) {
  const [comments, setComments] = useState(initialComments);
  const [newComment, setNewComment] = useState("");
  const [editing, setEditing] = useState<{ id: string; content: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputId = useId();

  const commit = (next: Comment[]) => {
    setComments(next);
    onCommentsChange?.(next);
  };

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSending(true);
    setError(null);

    const result = await createCommentAction(projectId, taskId, newComment.trim());
    if (result.success && result.data?.comment) {
      commit([...comments, result.data.comment]);
      setNewComment("");
    } else {
      setError(result.message);
    }
    setSending(false);
  };

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing?.content.trim()) return;
    setError(null);

    const result = await updateCommentAction(editing.id, editing.content);
    if (result.success && result.data?.comment) {
      const updated = result.data.comment;
      commit(comments.map((c) => (c.id === updated.id ? updated : c)));
      setEditing(null);
    } else {
      setError(result.message);
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!window.confirm("Supprimer ce commentaire ?")) return;
    setError(null);

    const result = await deleteCommentAction(commentId);
    if (result.success) commit(comments.filter((c) => c.id !== commentId));
    else setError(result.message);
  };

  return (
    <div className="mt-2 flex flex-col gap-2">
      {comments.length === 0 && (
        <p className="text-sm text-gray-700">Aucun commentaire pour le moment.</p>
      )}

      <ul className="flex flex-col gap-2">
        {comments.map((comment) => (
          <li key={comment.id} className="flex items-start gap-2">
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-200 text-sm font-medium"
            >
              {getInitials(comment.author.name)}
            </span>

            <div className="flex-1 rounded-xl border border-gray-200 bg-gray-50 p-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-gray-900">
                  {comment.author.name ?? "Utilisateur"}{" "}
                  <time
                    dateTime={new Date(comment.createdAt).toISOString()}
                    className="text-xs font-normal text-gray-700"
                  >
                    {formatDate(comment.createdAt)}
                  </time>
                </p>

                {comment.author.id === currentUser.userId && editing?.id !== comment.id && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditing({ id: comment.id, content: comment.content })}
                      className="text-xs text-blue-800 underline"
                    >
                      Modifier<span className="sr-only"> ce commentaire</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(comment.id)}
                      className="text-xs text-red-700 underline"
                    >
                      Supprimer<span className="sr-only"> ce commentaire</span>
                    </button>
                  </div>
                )}
              </div>

              {editing?.id === comment.id ? (
                <form onSubmit={handleUpdate} className="mt-1 flex flex-col gap-2">
                  <label htmlFor={`edit-${comment.id}`} className="sr-only">
                    Modifier le commentaire
                  </label>
                  <textarea
                    id={`edit-${comment.id}`}
                    value={editing.content}
                    onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                    rows={2}
                    autoFocus
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
                  />
                  <div className="flex gap-2">
                    <button type="submit" className="rounded-lg bg-black px-3 py-1 text-sm text-white">
                      Enregistrer
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(null)}
                      className="rounded-lg px-3 py-1 text-sm text-gray-800 hover:bg-gray-100"
                    >
                      Annuler
                    </button>
                  </div>
                </form>
              ) : (
                <p className="mt-1 text-sm whitespace-pre-line text-gray-800">{comment.content}</p>
              )}
            </div>
          </li>
        ))}
      </ul>

      <FormError message={error} />

      <form
        onSubmit={handleAdd}
        className="mt-3 flex items-start gap-3 rounded-xl border border-gray-200 bg-[#F7F7F7] p-3"
      >
        <span
          aria-hidden="true"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFE8D9] text-sm font-medium"
        >
          {getInitials(currentUser.name)}
        </span>
        <div className="flex-1">
          <label htmlFor={inputId} className="sr-only">
            Écrire un commentaire
          </label>
          <textarea
            id={inputId}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Ajouter un commentaire…"
            rows={2}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
          />
          <div className="mt-2 flex justify-end">
            <button
              type="submit"
              disabled={!newComment.trim() || sending}
              aria-busy={sending}
              className="rounded-lg bg-blue-700 px-4 py-1.5 text-sm text-white hover:bg-blue-800 disabled:bg-gray-500"
            >
              {sending ? "Envoi…" : "Envoyer"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
