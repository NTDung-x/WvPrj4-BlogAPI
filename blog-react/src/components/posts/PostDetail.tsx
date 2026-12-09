import { ArrowLeft, Heart, Loader2, MessageCircle } from 'lucide-react';
import { formatDate } from '@/lib/format';
import { useBlogStore } from '@/stores/blogStore';
import { usePostDetail } from '@/hooks/usePosts';
import type { Post } from '@/types/blog';
import { UserAvatar } from '@/components/user/Avatar';
import { PostActionsMenu } from './PostActionsMenu';

type PostDetailProps = {
  post: Post;
  onEdit: (post: Post) => void;
  onDelete: (post: Post) => void;
  onCommentClick?: () => void;
};

export function PostDetail({
  post,
  onEdit,
  onDelete,
  onCommentClick,
}: PostDetailProps) {
  const { isLoadingDetail } = usePostDetail(post.id);

  const likedPostIds = useBlogStore((state) => state.likedPostIds);
  const toggleLike = useBlogStore((state) => state.toggleLike);
  const setSelectedPost = useBlogStore((state) => state.setSelectedPost);
  const setSelectedCategoryId = useBlogStore(
    (state) => state.setSelectedCategoryId
  );
  const setActiveView = useBlogStore((state) => state.setActiveView);

  const isLiked = likedPostIds.includes(post.id);
  const authorName = post.author?.name || 'Ẩn danh';
  const categoryName = post.category?.name || 'Chưa phân loại';
  const tags = post.tags ?? [];
  const commentCount = post.comments?.length ?? post._count?.comments ?? 0;

  const handleBackHome = () => {
    setSelectedPost(null);
    setActiveView('feed');
    window.scrollTo(0, 0);
  };

  const handleFilterCategory = () => {
    if (!post.categoryId) return;
    setSelectedCategoryId(post.categoryId);
    setSelectedPost(null);
    setActiveView('feed');
    window.scrollTo(0, 0);
  };

  return (
    <article className="rounded-xl border border-line bg-surface p-5 sm:p-8 shadow-xs">
      {/* Breadcrumb + Thời gian + Menu CRUD */}
      <div className="flex justify-between items-center text-xs text-muted-foreground gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={handleBackHome}
            className="inline-flex items-center gap-1 hover:text-fg transition shrink-0"
          >
            <ArrowLeft className="size-3.5" />
            <span>Trang chủ</span>
          </button>
          <span>&gt;&gt;</span>
          {post.categoryId ? (
            <button
              type="button"
              onClick={handleFilterCategory}
              className="truncate hover:text-fg transition"
            >
              {categoryName}
            </button>
          ) : (
            <span className="truncate">{categoryName}</span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span>{formatDate(post.createdAt)}</span>
          <PostActionsMenu post={post} onEdit={onEdit} onDelete={onDelete} />
        </div>
      </div>

      {/* Tiêu đề */}
      <h1 className="mt-4 text-2xl sm:text-4xl font-bold tracking-tight leading-tight text-fg">
        {post.title}
      </h1>

      {/* Thông tin tác giả, dải Tag và Tim / Bình luận */}
      <div className="mt-5 flex flex-wrap sm:flex-nowrap items-center gap-3 py-3 border-y border-line">
        <div className="flex items-center gap-2 shrink-0">
          <UserAvatar name={authorName} size={30} />
          <span className="text-sm font-medium text-fg">{authorName}</span>
        </div>

        {tags.length > 0 && (
          <div
            className="hscroll overflow-x-auto flex gap-1.5 w-full sm:w-65 shrink-0 order-3 sm:order-0"
            style={{
              maskImage:
                'linear-gradient(to right, transparent 0, #000 8px, #000 calc(100% - 16px), transparent 100%)',
            }}
          >
            {tags.map((t, idx) => {
              const rawName = t.tag?.name;
              if (!rawName) return null;
              const label = rawName.startsWith('#') ? rawName : `#${rawName}`;
              return (
                <span
                  key={t.tagId ?? idx}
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
            onClick={() => toggleLike(post.id)}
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

          <button
            type="button"
            onClick={onCommentClick}
            aria-label="Xem bình luận"
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-fg rounded-md px-2 py-1 hover:bg-surface2 transition"
          >
            <MessageCircle className="size-4" />
            <span className="tabular-nums">{commentCount}</span>
          </button>
        </div>
      </div>

      {/* Nội dung */}
      <div className="mt-6 text-[15px] leading-7 text-fg whitespace-pre-line wrap-break-word">
        {post.content}
      </div>

      {isLoadingDetail && (
        <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="size-3.5 animate-spin" />
          <span>Đang đồng bộ dữ liệu bài viết...</span>
        </div>
      )}
    </article>
  );
}