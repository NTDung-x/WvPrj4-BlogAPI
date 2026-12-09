import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useBlogStore } from '@/stores/blogStore';
import type { Post } from '@/types/blog';
import { Button } from '@/components/ui/button';
import { PostCard } from './PostCard';

type PostFeedProps = {
  onRefetch: () => void;
  onOpenCreate: () => void;
  onOpenEdit: (post: Post) => void;
  onOpenDelete: (post: Post) => void;
};

export function PostFeed({
  onRefetch,
  onOpenCreate,
  onOpenEdit,
  onOpenDelete,
}: PostFeedProps) {
  const posts = useBlogStore((state) => state.posts);
  const pagination = useBlogStore((state) => state.pagination);
  const isLoading = useBlogStore((state) => state.isLoading);
  const error = useBlogStore((state) => state.error);

  const search = useBlogStore((state) => state.search);
  const selectedCategoryId = useBlogStore((state) => state.selectedCategoryId);
  const selectedTag = useBlogStore((state) => state.selectedTag);
  const categories = useBlogStore((state) => state.categories);
  const page = useBlogStore((state) => state.page);

  const setPage = useBlogStore((state) => state.setPage);
  const resetFilters = useBlogStore((state) => state.resetFilters);
  const setSelectedPost = useBlogStore((state) => state.setSelectedPost);
  const setActiveView = useBlogStore((state) => state.setActiveView);

  const hasActiveFilter = Boolean(
    search.trim() || selectedCategoryId || selectedTag
  );

  const activeCategoryName = categories.find(
    (c) => c.id === selectedCategoryId
  )?.name;

  const handleOpenDetail = (post: Post) => {
    setSelectedPost(post);
    setActiveView('detail');
    window.scrollTo(0, 0);
  };

  return (
    <div className="flex-1 flex flex-col justify-between">
      <div>
        {/* Thanh hiển thị bộ lọc đang áp dụng */}
        {hasActiveFilter && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-surface px-3.5 py-2 text-xs text-muted-foreground">
            <div className="flex flex-wrap items-center gap-1.5">
              <span>Đang lọc theo:</span>
              {search.trim() && (
                <span className="rounded-md bg-surface2 px-2 py-0.5 text-fg font-medium">
                  Từ khóa "{search.trim()}"
                </span>
              )}
              {activeCategoryName && (
                <span className="rounded-md bg-surface2 px-2 py-0.5 text-fg font-medium">
                  Danh mục: {activeCategoryName}
                </span>
              )}
              {selectedTag && (
                <span className="rounded-md bg-surface2 px-2 py-0.5 text-fg font-medium">
                  {selectedTag.startsWith('#') ? selectedTag : `#${selectedTag}`}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="text-fg font-medium hover:underline"
            >
              Xóa bộ lọc
            </button>
          </div>
        )}

        {/* Trạng thái đang tải */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground gap-2">
            <Loader2 className="size-6 animate-spin text-fg" />
            <p className="text-sm">Đang tải danh sách bài viết...</p>
          </div>
        )}

        {/* Trạng thái lỗi */}
        {!isLoading && error && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-center space-y-3">
            <AlertCircle className="mx-auto size-7 text-destructive" />
            <p className="text-sm font-medium text-destructive">{error}</p>
            <Button variant="outline" size="sm" onClick={onRefetch}>
              <RotateCcw className="mr-2 size-3.5" />
              Tải danh sách bài viết thất bại. Vui lòng thử lại!
            </Button>
          </div>
        )}

        {/* Danh sách bài viết */}
        {!isLoading && !error && posts.length === 0 && (
          <div className="rounded-xl border border-line bg-surface p-10 text-center space-y-2">
            <p className="text-base font-semibold text-fg">
              Không tìm thấy bài viết nào
            </p>
            <p className="text-sm text-muted-foreground">
              {hasActiveFilter
                ? 'Hãy thử thay đổi từ khóa hoặc bộ lọc hiện tại để thử lại.'
                : 'Hãy bấm nút + bên dưới để tạo bài viết đầu tiên.'}
            </p>
          </div>
        )}

        {!isLoading && !error && posts.length > 0 && (
          <div className="flex flex-col gap-4">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onOpen={handleOpenDetail}
                onEdit={onOpenEdit}
                onDelete={onOpenDelete}
              />
            ))}
          </div>
        )}

        {/* Điều hướng phân trang */}
        {!isLoading && !error && pagination && pagination.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => {
                setPage(page - 1);
                window.scrollTo(0, 0);
              }}
            >
              <ChevronLeft className="mr-1 size-4" />
              Trang trước
            </Button>

            <span className="text-sm text-muted-foreground tabular-nums">
              Trang <strong className="text-fg">{pagination.page}</strong> /{' '}
              {pagination.totalPages}
            </span>

            <Button
              variant="outline"
              size="sm"
              disabled={page >= pagination.totalPages}
              onClick={() => {
                setPage(page + 1);
                window.scrollTo(0, 0);
              }}
            >
              Trang sau
              <ChevronRight className="ml-1 size-4" />
            </Button>
          </div>
        )}
      </div>

      {/* (+) tạo bài viết mới */}
      <div className="sticky bottom-6 pt-6 pr-3 flex justify-end pointer-events-none z-20">
        <button
          type="button"
          onClick={onOpenCreate}
          aria-label="Tạo bài viết mới"
          className="pointer-events-auto size-14 rounded-full bg-fg text-bg grid place-items-center shadow-lg hover:scale-105 active:scale-95 transition ring-1 ring-line"
        >
          <Plus className="size-6" />
        </button>
      </div>
    </div>
  );
}