import { Loader2 } from 'lucide-react';
import { usePostActions } from '@/hooks/usePosts';
import type { Post } from '@/types/blog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

type PostDeleteDialogProps = {
  post: Post | null;
  onClose: () => void;
};

export function PostDeleteDialog({ post, onClose }: PostDeleteDialogProps) {
  const { isSubmitting, deletePost } = usePostActions();

  const handleConfirmDelete = async () => {
    if (!post) return;
    const ok = await deletePost(post.id);
    if (ok) {
      onClose();
    }
  };

  return (
    <Dialog open={Boolean(post)} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-105">
        <DialogHeader>
          <DialogTitle>Xóa bài viết</DialogTitle>
          <DialogDescription className="pt-1">
            Bạn có chắc chắn muốn xóa bài viết{' '}
            <strong className="text-fg">"{post?.title}"</strong>
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="mt-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Hủy
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirmDelete}
            disabled={isSubmitting}
          >
            {isSubmitting && <Loader2 className="mr-2 size-4 animate-spin" />}
            Xóa bài viết
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}