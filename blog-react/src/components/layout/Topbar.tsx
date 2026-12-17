import { useEffect, useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import { useBlogStore } from '@/stores/blogStore';
import { useAuthStore } from '@/stores/authStore';
import { UserAvatar } from '@/components/user/Avatar';

export function Topbar() {
  const search = useBlogStore((state) => state.search);
  const setSearch = useBlogStore((state) => state.setSearch);
  const setSelectedPost = useBlogStore((state) => state.setSelectedPost);
  const setActiveView = useBlogStore((state) => state.setActiveView);

  const [inputText, setInputText] = useState(search);

  // Đồng bộ khi bấm resetFilters từ logo
  useEffect(() => {
    setInputText(search);
  }, [search]);

  const handleSearch = () => {
    const keyword = inputText.trim();
    setSearch(keyword);
    // Nếu đang ở chi tiết bài viết mà tìm kiếm, tự động chuyển về danh sách
    if (keyword) {
      setSelectedPost(null);
      setActiveView('feed');
    }
  };

  return (
    <header className="hidden lg:flex items-center gap-3 mb-6">
      <div className="flex-1 flex items-center gap-2.5 h-10 rounded-full border border-line bg-surface px-4 text-muted-foreground focus-within:ring-2 focus-within:ring-fg/10">
        <Search className="size-4 shrink-0" />
        <input
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleSearch();
            }
          }}
          placeholder="Tìm kiếm..."
          className="flex-1 bg-transparent outline-none text-sm text-fg placeholder:text-muted-foreground"
        />
        {inputText && (
          <button
            type="button"
            onClick={() => {
              setInputText('');
              setSearch('');
            }}
            className="size-5 grid place-items-center rounded-full hover:bg-surface2 text-muted-foreground hover:text-fg"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>
    </header>
  );
}

type MobileHeaderProps = {
  onOpenLeft: () => void;
  onOpenRight: () => void;
};

export function MobileHeader({ onOpenLeft, onOpenRight }: MobileHeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);

  const currentUser = useAuthStore((state) => state.currentUser);
  const search = useBlogStore((state) => state.search);
  const setSearch = useBlogStore((state) => state.setSearch);
  const resetFilters = useBlogStore((state) => state.resetFilters);
  const setSelectedPost = useBlogStore((state) => state.setSelectedPost);
  const setActiveView = useBlogStore((state) => state.setActiveView);

  const [inputText, setInputText] = useState(search);

  useEffect(() => {
    setInputText(search);
  }, [search]);

  const handleSearch = () => {
    const keyword = inputText.trim();
    setSearch(keyword);
    if (keyword) {
      setSelectedPost(null);
      setActiveView('feed');
    }
  };

  const handleGoHome = () => {
    resetFilters();
    setSelectedPost(null);
    setActiveView('feed');
    window.scrollTo(0, 0);
  };

  return (
    <header className="lg:hidden sticky top-0 z-30 h-14 px-3 flex items-center gap-2 border-b border-line bg-bg/95 backdrop-blur">
      {searchOpen ? (
        <>
          <div className="flex-1 flex items-center gap-2 h-9 rounded-full border border-line bg-surface px-3 text-muted-foreground">
            <Search className="size-4 shrink-0" />
            <input
              autoFocus
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSearch();
                }
              }}
              placeholder="Tìm kiếm..."
              className="flex-1 bg-transparent outline-none text-sm text-fg placeholder:text-muted-foreground"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setSearchOpen(false);
              setInputText('');
              setSearch('');
            }}
            className="size-9 grid place-items-center rounded-md hover:bg-surface2"
          >
            <X className="size-4" />
          </button>
        </>
      ) : (
        <>
          <button
            type="button"
            onClick={onOpenLeft}
            className="size-9 grid place-items-center rounded-md hover:bg-surface2"
          >
            <Menu className="size-5" />
          </button>

          <button
            type="button"
            onClick={handleGoHome}
            className="flex items-center gap-2"
          >
            <div className="size-7 rounded-md bg-fg text-bg grid place-items-center text-sm font-semibold">
              B
            </div>
            <span className="font-semibold tracking-tight">Blog</span>
          </button>

          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="size-9 grid place-items-center rounded-md hover:bg-surface2"
            >
              <Search className="size-4" />
            </button>

            <button
              type="button"
              onClick={onOpenRight}
              className="rounded-full ml-1"
            >
              <UserAvatar name={currentUser?.name || 'User'} size={32} />
            </button>
          </div>
        </>
      )}
    </header>
  );
}