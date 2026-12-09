import { useRef, useState } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { useAuthStore } from '@/stores/authStore';
import { useBlogStore } from '@/stores/blogStore';
import { useFetchPosts, useMyPosts } from '@/hooks/usePosts';
import { useMeta } from '@/hooks/useMeta';
import type { Post } from '@/types/blog';

import { AuthScreen } from '@/components/auth/AuthScreen';
import { LeftSidebar } from '@/components/layout/LeftSidebar';
import { Topbar, MobileHeader } from '@/components/layout/Topbar';
import {
  RightSidebar,
  UserProfileDrawer,
} from '@/components/layout/RightSidebar';
import { Drawer } from '@/components/layout/Drawer';
import { PostFeed } from '@/components/posts/PostFeed';
import { PostDetail } from '@/components/posts/PostDetail';
import { PostModal } from '@/components/posts/PostModal';
import { PostDeleteDialog } from '@/components/posts/PostDeleteDialog';
import { CommentSection } from '@/components/comments/Comments';

function AuthenticatedApp() {
  const currentUser = useAuthStore((state) => state.currentUser);
  const activeView = useBlogStore((state) => state.activeView);
  const selectedPost = useBlogStore((state) => state.selectedPost);

  // Kích hoạt tải danh mục/tag, danh sách bài viết và bài viết của user
  useMeta();
  const { refetch } = useFetchPosts();
  useMyPosts(currentUser?.id);

  const [leftDrawerOpen, setLeftDrawerOpen] = useState(false);
  const [rightDrawerOpen, setRightDrawerOpen] = useState(false);

  const [postModal, setPostModal] = useState<{
    open: boolean;
    editPost: Post | null;
  }>({ open: false, editPost: null });

  const [deletingPost, setDeletingPost] = useState<Post | null>(null);

  const mobileCommentsRef = useRef<HTMLDivElement | null>(null);

  const scrollToMobileComments = () => {
    mobileCommentsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const isDetailView = activeView === 'detail' && Boolean(selectedPost);

  return (
    <div className="min-h-screen w-full bg-bg text-fg flex">
      {/* Cột trái cố định trên Desktop */}
      <aside className="hidden lg:block w-60 shrink-0 border-r border-line bg-surface h-screen sticky top-0 p-4 overflow-y-auto">
        <LeftSidebar />
      </aside>

      {/* Nội dung chính ở giữa */}
      <main className="flex-1 min-w-0 flex flex-col min-h-screen">
        <MobileHeader
          onOpenLeft={() => setLeftDrawerOpen(true)}
          onOpenRight={() => setRightDrawerOpen(true)}
        />

        <div className="flex-1 flex flex-col px-4 sm:px-8 py-4 lg:py-6">
          <div className="w-full max-w-205 mx-auto flex-1 flex flex-col">
            <Topbar />

            {isDetailView && selectedPost ? (
              <>
                <PostDetail
                  post={selectedPost}
                  onEdit={(p) => setPostModal({ open: true, editPost: p })}
                  onDelete={(p) => setDeletingPost(p)}
                  onCommentClick={scrollToMobileComments}
                />
                <div ref={mobileCommentsRef}>
                  <CommentSection postId={selectedPost.id} variant="inline" />
                </div>
              </>
            ) : (
              <PostFeed
                onRefetch={refetch}
                onOpenCreate={() =>
                  setPostModal({ open: true, editPost: null })
                }
                onOpenEdit={(p) => setPostModal({ open: true, editPost: p })}
                onOpenDelete={(p) => setDeletingPost(p)}
              />
            )}
          </div>
        </div>
      </main>

      {/* Cột phải cố định trên Desktop */}
      <RightSidebar>
        {isDetailView && selectedPost && (
          <CommentSection postId={selectedPost.id} variant="sidebar" />
        )}
      </RightSidebar>

      {/* Drawer trái & phải cho Tablet / Mobile */}
      <Drawer
        side="left"
        open={leftDrawerOpen}
        onClose={() => setLeftDrawerOpen(false)}
      >
        <div className="p-4 overflow-y-auto">
          <LeftSidebar onNavigate={() => setLeftDrawerOpen(false)} />
        </div>
      </Drawer>

      <Drawer
        side="right"
        open={rightDrawerOpen}
        onClose={() => setRightDrawerOpen(false)}
      >
        <UserProfileDrawer
          onCloseDrawer={() => setRightDrawerOpen(false)}
        />
      </Drawer>

      {/* Modal Tạo / Chỉnh sửa bài viết */}
      <PostModal
        open={postModal.open}
        editPost={postModal.editPost}
        onClose={() => setPostModal({ open: false, editPost: null })}
      />

      {/* Dialog Xác nhận xóa bài viết */}
      <PostDeleteDialog
        post={deletingPost}
        onClose={() => setDeletingPost(null)}
      />
    </div>
  );
}

export function App() {
  const currentUser = useAuthStore((state) => state.currentUser);

  return (
    <>
      <Toaster position="top-right" richColors />
      {currentUser ? <AuthenticatedApp /> : <AuthScreen />}
    </>
  );
}

export default App;