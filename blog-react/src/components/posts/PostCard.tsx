import { Heart, MessageCircle } from 'lucide-react';
import { formatDate } from '@/lib/format';
import { useBlogStore } from '@/stores/blogStore';
import type { Post } from '@/types/blog';
import { UserAvatar } from '@/components/common/UserAvatar';
import { PostActionsMenu } from './PostActionsMenu';

type PostCardProps = {
  post: Post;
  onOpen: (post: Post) => void;
  onEdit: (post: Post) => void;
  onDelete: (post: Post) => void;
};

export function PostCard({ post, onOpen, onEdit, onDelete }: PostCardProps) {
  const likedPostIds = useBlogStore((state) => state.likedPostIds);
  const toggleLike = useBlogStore((state) => state.toggleLike);

  const isLiked = likedPostIds.includes(post.id);
  const authorName = post.author?.name || 'Ẩn danh';
  const categoryName = post.category?.name || 'Chung';
  const tags = post.tags ?? [];
  const commentCount = post._count?.comments ?? post.comments?.length ?? 0;

  return (
    <article
      onClick={() => onOpen(post)}
      className="rounded-xl border border-line bg-surface p-4 sm:p-5 shadow-xs hover:shadow-md hover:border-muted-foreground/40 transition cursor-pointer"
    >
      {/* Hàng trên: Breadcrumb + Thời gian + Menu 3 chấm */}
      <div className="flex justify-between items-center text-xs text-muted-foreground gap-2">
        <span className="truncate">
          Trang chủ &gt;&gt; {categoryName}
        </span>

        <div className="flex items-center gap-1.5 shrink-0">
          <span>{formatDate(post.createdAt)}</span>
          <PostActionsMenu post={post} onEdit={onEdit} onDelete={onDelete} />
        </div>
      </div>

      {/* Tiêu đề bài viết */}
      <h2 className="mt-3 text-lg sm:text-xl font-bold tracking-tight text-fg hover:underline">
        {post.title}
      </h2>

      {/* Hàng dưới: Tác giả + Dải Tag cuộn ngang + Tim & Bình luận */}
      <div className="mt-4 flex flex-wrap sm:flex-nowrap items-center gap-3">
        <div className="flex items-center gap-2 shrink-0">
          <UserAvatar name={authorName} size={28} />
          <span className="text-sm font-medium text-fg">{authorName}</span>
        </div>

        {tags.length > 0 && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="hscroll overflow-x-auto flex gap-1.5 w-full sm:w-65 shrink-0 order-3 sm:order-0"
            style={{
              maskImage:
                'linear-gradient(to right, transparent 0, #000 8px, #000 calc(100% - 16px), transparent 100%)',
            }}
          >
            {tags.map((t) => {
              const label = t.tag?.name.startsWith('#') ? t.tag?.name : `#${t.tag?.name}`;
              return (
                <span
                  key={t.tag?.id}
                  className="shrink-0 text-xs rounded-full border border-line bg-surface2 text-muted-foreground px-2.5 py-0.5"
                >
                  {label}
                </span>
              );
            })}
          </div>
        )}

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            aria-label={isLiked ? 'Bỏ thích' : 'Thích bài viết'}
            onClick={(e) => {
              e.stopPropagation();
              toggleLike(post.id);
            }}
            className={`grid place-items-center rounded-md p-1.5 hover:bg-surface2 transition ${
              isLiked ? 'text-[#EF4444]' : 'text-muted-foreground'
            }`}
          >
            <Heart
              className="size-4"
              fill={isLiked ? '#EF4444' : 'none'}
              stroke={isLiked ? '#EF4444' : 'currentColor'}
            />
          </button>

          <span className="flex items-center gap-1.5 text-sm text-muted-foreground px-2 py-1">
            <MessageCircle className="size-4" />
            <span className="tabular-nums">{commentCount}</span>
          </span>
        </div>
      </div>
    </article>
  );
}