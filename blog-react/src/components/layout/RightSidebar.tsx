import { useState, type ReactNode } from 'react';
import { ChevronUp, LogOut } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useBlogStore } from '@/stores/blogStore';
import { useAuth } from '@/hooks/useAuth';
import type { Post } from '@/types/blog';
import { UserAvatar } from '@/components/common/UserAvatar';

function UserProfileHeader({
  name,
  onCollapse,
  showCollapse = false,
}: {
  name: string;
  onCollapse?: () => void;
  showCollapse?: boolean;
}) {
  return (
    <div className="relative flex flex-col items-center pt-8 pb-5 px-4">
      {showCollapse && onCollapse && (
        <button
          type="button"
          onClick={onCollapse}
          aria-label="Thu gọn"
          className="absolute top-2.5 right-2.5 size-7 grid place-items-center rounded-md text-muted-foreground hover:bg-surface2"
        >
          <ChevronUp className="size-4" />
        </button>
      )}
      <UserAvatar name={name} size={88} />
      <div className="mt-3 font-semibold text-base text-fg text-center">
        {name}
      </div>
    </div>
  );
}

function PublishedPostList({ onSelectPost }: { onSelectPost?: () => void }) {
  const myPosts = useBlogStore((state) => state.myPosts);
  const setSelectedPost = useBlogStore((state) => state.setSelectedPost);
  const setActiveView = useBlogStore((state) => state.setActiveView);

  const handleOpenPost = (post: Post) => {
    setSelectedPost(post);
    setActiveView('detail');
    window.scrollTo(0, 0);
    onSelectPost?.();
  };

  return (
    <div className="px-4">
      <div className="text-sm font-medium text-fg mb-2">Post đã đăng</div>
      {myPosts.length === 0 ? (
        <p className="text-xs text-muted-foreground py-2">
          Bạn chưa đăng bài viết nào.
        </p>
      ) : (
        <ul className="flex flex-col gap-1">
          {myPosts.map((post) => (
            <li key={post.id}>
              <button
                type="button"
                onClick={() => handleOpenPost(post)}
                title={post.title}
                className="w-full text-left text-sm text-muted-foreground px-3 py-2 rounded-md border border-transparent hover:border-line hover:bg-surface2 hover:text-fg transition truncate"
              >
                {post.title}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function UserProfileDrawer({
  onCloseDrawer,
}: {
  onCloseDrawer?: () => void;
}) {
  const currentUser = useAuthStore((state) => state.currentUser);
  const { logout } = useAuth();
  const userName = currentUser?.name || 'Người dùng';

  return (
    <>
      <UserProfileHeader name={userName} />
      <div className="border-t border-line pt-4 flex-1 overflow-y-auto">
        <PublishedPostList onSelectPost={onCloseDrawer} />
      </div>
      <div className="p-4 border-t border-line">
        <button
          type="button"
          onClick={logout}
          className="w-full h-10 rounded-md border border-line bg-bg text-sm font-medium text-fg hover:bg-surface2 transition flex items-center justify-center gap-2"
        >
          <LogOut className="size-4" />
          Đăng xuất
        </button>
      </div>
    </>
  );
}

type RightSidebarProps = {
  children?: ReactNode;
};

export function RightSidebar({ children }: RightSidebarProps) {
  const [userExpanded, setUserExpanded] = useState(false);

  const currentUser = useAuthStore((state) => state.currentUser);
  const activeView = useBlogStore((state) => state.activeView);
  const { logout } = useAuth();

  const userName = currentUser?.name || 'Người dùng';

  return (
    <aside className="hidden lg:flex w-72 shrink-0 border-l border-line bg-surface h-screen sticky top-0 flex-col">
      {activeView === 'feed' ? (
        <>
          <UserProfileHeader name={userName} />
          <div className="border-t border-line pt-4 flex-1 overflow-y-auto">
            <PublishedPostList />
          </div>
          <div className="p-4 border-t border-line">
            <button
              type="button"
              onClick={logout}
              className="w-full h-10 rounded-md border border-line bg-bg text-sm font-medium text-fg hover:bg-surface2 transition flex items-center justify-center gap-2"
            >
              <LogOut className="size-4" />
              Đăng xuất
            </button>
          </div>
        </>
      ) : (
        <>
          {/* Thanh User thu gọn trên cùng khi đang xem Chi tiết bài viết, nhường chỗ cho bình luận */}
          <div className="relative z-10">
            <button
              type="button"
              onClick={() => setUserExpanded(!userExpanded)}
              className="w-full h-14 px-4 flex items-center gap-3 border-b border-line bg-surface hover:bg-surface2 transition"
            >
              <UserAvatar name={userName} size={28} />
              <span className="text-sm font-medium text-fg flex-1 text-left truncate">
                {userName}
              </span>
              <ChevronUp
                className={`size-4 text-muted-foreground transition-transform ${
                  userExpanded ? '' : 'rotate-180'
                }`}
              />
            </button>

            {/* Thẻ User đè lên danh sách bình luận */}
            {userExpanded && (
              <div className="absolute top-0 inset-x-0 bg-surface border-b border-line shadow-lg pb-4 max-h-[80vh] flex flex-col">
                <UserProfileHeader
                  name={userName}
                  showCollapse
                  onCollapse={() => setUserExpanded(false)}
                />
                <div className="overflow-y-auto max-h-56">
                  <PublishedPostList
                    onSelectPost={() => setUserExpanded(false)}
                  />
                </div>
                <div className="px-4 mt-4">
                  <button
                    type="button"
                    onClick={logout}
                    className="w-full h-10 rounded-md border border-line bg-bg text-sm font-medium text-fg hover:bg-surface2 transition flex items-center justify-center gap-2"
                  >
                    <LogOut className="size-4" />
                    Đăng xuất
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Bình luận trong Chi tiết bài viết */}
          {children}
        </>
      )}
    </aside>
  );
}