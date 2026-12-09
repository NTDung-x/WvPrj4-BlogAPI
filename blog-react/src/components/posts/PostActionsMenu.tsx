import { Bookmark, MoreVertical, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/authStore';
import { useBlogStore } from '@/stores/blogStore';
import type { Post } from '@/types/blog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

type PostActionsMenuProps = {
  post: Post;
  onEdit: (post: Post) => void;
  onDelete: (post: Post) => void;
};

export function PostActionsMenu({
  post,
  onEdit,
  onDelete,
}: PostActionsMenuProps) {
  const currentUser = useAuthStore((state) => state.currentUser);
  const savedPostIds = useBlogStore((state) => state.savedPostIds);
  const toggleSave = useBlogStore((state) => state.toggleSave);

  // Ẩn menu nếu không phải bài viết của tác giả hiện tại
  if (!currentUser || post.authorId !== currentUser.id) {
    return null;
  }

  const isSaved = savedPostIds.includes(post.id);

  const handleToggleSave = () => {
    toggleSave(post.id);
    toast.success(
      isSaved ? 'Đã bỏ lưu bài viết' : 'Đã lưu bài viết vào danh sách đọc'
    );
  };

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Tùy chọn bài viết"
            className="size-7 grid place-items-center rounded-md text-muted-foreground hover:bg-surface2 hover:text-fg transition outline-none"
          >
            <MoreVertical className="size-4" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onClick={() => onEdit(post)}>
            <Pencil className="mr-2 size-4" />
            <span>Chỉnh sửa</span>
          </DropdownMenuItem>

          <DropdownMenuItem onClick={handleToggleSave}>
            <Bookmark
              className={`mr-2 size-4 ${isSaved ? 'fill-current' : ''}`}
            />
            <span>{isSaved ? 'Bỏ lưu bài viết' : 'Lưu bài viết'}</span>
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => onDelete(post)}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="mr-2 size-4" />
            <span>Xóa bài viết</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}