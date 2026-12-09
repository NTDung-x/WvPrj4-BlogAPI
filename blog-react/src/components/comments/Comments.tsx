import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { formatDate } from '@/lib/format';
import { useAuthStore } from '@/stores/authStore';
import { useBlogStore } from '@/stores/blogStore';
import { useComments } from '@/hooks/useComments';
import type { Comment } from '@/types/blog';
import { UserAvatar } from '@/components/user/Avatar';

type CommentSectionProps = {
  postId: string;
  variant?: 'sidebar' | 'inline';
};

export function CommentSection({
  postId,
  variant = 'sidebar',
}: CommentSectionProps) {
  const [writing, setWriting] = useState(false);
  const [draft, setDraft] = useState('');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  const currentUser = useAuthStore((state) => state.currentUser);
  const selectedComments = useBlogStore((state) => state.selectedPost?.comments);
  const comments = selectedComments ?? [];

  const { isSubmitting, addComment, updateComment, deleteComment } = useComments();

  const handleSubmitNew = async () => {
    if (!draft.trim() || isSubmitting) return;
    const ok = await addComment(postId, draft);
    if (ok) {
      setDraft('');
      setWriting(false);
    }
  };

  const handleEdit = (comment: Comment) => {
    setEditingId(comment.id);
    setEditDraft(comment.content);
  };

  const handleSaveEdit = async (commentId: string) => {
    if (!editDraft.trim() || isSubmitting) return;
    const ok = await updateComment(commentId, editDraft);
    if (ok) {
      setEditingId(null);
      setEditDraft('');
    }
  };

  const composer = writing ? (
    <div className="flex flex-col gap-2">
      <textarea
        autoFocus
        rows={3}
        disabled={isSubmitting}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            handleSubmitNew();
          }
        }}
        placeholder="Viết bình luận..."
        className="w-full rounded-2xl border border-line bg-bg p-3 text-sm text-fg outline-none resize-none focus:ring-2 focus:ring-fg/10 placeholder:text-muted-foreground"
      />
      <div className="flex gap-2 justify-end">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => {
            setWriting(false);
            setDraft('');
          }}
          className="h-8 px-3 rounded-full border border-line bg-bg text-sm text-fg hover:bg-surface2 transition"
        >
          Hủy
        </button>
        <button
          type="button"
          disabled={isSubmitting || !draft.trim()}
          onClick={handleSubmitNew}
          className="h-8 px-4 rounded-full bg-fg text-bg text-sm font-medium hover:opacity-90 disabled:opacity-50 transition"
        >
          {isSubmitting ? 'Đang gửi...' : 'Gửi'}
        </button>
      </div>
    </div>
  ) : (
    <button
      type="button"
      onClick={() => setWriting(true)}
      className="w-full h-10 rounded-full border border-line bg-bg text-sm text-muted-foreground text-left px-4 hover:bg-surface2 transition"
    >
      Viết bình luận
    </button>
  );

  const commentList =
    comments.length === 0 ? (
      <p className="text-xs text-muted-foreground py-4 text-center">
        Chưa có bình luận nào!
      </p>
    ) : (
      <div className="flex flex-col gap-3">
        {comments.map((c) => {
          const authorName = c.author?.name || 'Người dùng';
          const isOwner = Boolean(currentUser && c.authorId === currentUser.id);
          const isEditing = editingId === c.id;

          return (
            <div key={c.id} className="flex gap-2.5 group">
              <UserAvatar name={authorName} size={28} />

              <div className="flex-1 rounded-2xl rounded-tl-sm border border-line bg-bg px-3 py-2 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-fg truncate">
                    {authorName}
                  </span>

                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-[10px] text-muted-foreground">
                      {formatDate(c.createdAt)}
                    </span>

                    {isOwner && !isEditing && (
                      <div className="flex items-center gap-0.5 ml-1">
                        <button
                          type="button"
                          title="Sửa bình luận"
                          onClick={() => handleEdit(c)}
                          className="size-5 grid place-items-center rounded text-muted-foreground hover:text-fg hover:bg-surface2 transition"
                        >
                          <Pencil className="size-3" />
                        </button>
                        <button
                          type="button"
                          title="Xóa bình luận"
                          disabled={isSubmitting}
                          onClick={() => deleteComment(c.id)}
                          className="size-5 grid place-items-center rounded text-muted-foreground hover:text-destructive hover:bg-surface2 transition"
                        >
                          <Trash2 className="size-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {isEditing ? (
                  <div className="mt-1.5 space-y-1.5">
                    <textarea
                      autoFocus
                      rows={2}
                      disabled={isSubmitting}
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value)}
                      className="w-full rounded-lg border border-line bg-surface p-2 text-sm text-fg outline-none resize-none focus:ring-2 focus:ring-fg/10"
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => setEditingId(null)}
                        className="h-6 px-2.5 rounded-full border border-line text-xs hover:bg-surface2"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        disabled={isSubmitting || !editDraft.trim()}
                        onClick={() => handleSaveEdit(c.id)}
                        className="h-6 px-3 rounded-full bg-fg text-bg text-xs font-medium disabled:opacity-50"
                      >
                        Lưu
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground mt-0.5 whitespace-pre-line wrap-break-word">
                    {c.content}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );

  if (variant === 'inline') {
    return (
      <section className="lg:hidden mt-6 rounded-xl border border-line bg-surface p-4 sm:p-5">
        <div className="text-sm font-medium text-fg mb-3">
          Bình luận: ({comments.length})
        </div>
        <div className="mb-4">{composer}</div>
        {commentList}
      </section>
    );
  }

  return (
    <>
      <div className="px-4 pt-4 pb-2 text-sm font-medium text-fg">
        Bình luận: ({comments.length})
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-4">{commentList}</div>
      <div className="p-4 border-t border-line bg-surface">{composer}</div>
    </>
  );
}