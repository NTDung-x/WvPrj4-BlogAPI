import { useState } from 'react';
import { ChevronUp, Plus } from 'lucide-react';
import { useBlogStore } from '@/stores/blogStore';
import { useMetaActions } from '@/hooks/useMeta';

type LeftSidebarProps = {
  onNavigate?: () => void;
};

export function LeftSidebar({ onNavigate }: LeftSidebarProps) {
  const [catOpen, setCatOpen] = useState(true);
  const [tagOpen, setTagOpen] = useState(true);

  const [addingCat, setAddingCat] = useState(false);
  const [catName, setCatName] = useState('');

  const [addingTag, setAddingTag] = useState(false);
  const [tagName, setTagName] = useState('');

  const categories = useBlogStore((state) => state.categories);
  const tags = useBlogStore((state) => state.tags);
  const selectedCategoryId = useBlogStore((state) => state.selectedCategoryId);
  const selectedTag = useBlogStore((state) => state.selectedTag);

  const setSelectedCategoryId = useBlogStore(
    (state) => state.setSelectedCategoryId
  );
  const setSelectedTag = useBlogStore((state) => state.setSelectedTag);
  const resetFilters = useBlogStore((state) => state.resetFilters);
  const setSelectedPost = useBlogStore((state) => state.setSelectedPost);
  const setActiveView = useBlogStore((state) => state.setActiveView);

  const { isCreating, createCategory, createTag } = useMetaActions();

  const handleGoHome = () => {
    resetFilters();
    setSelectedPost(null);
    setActiveView('feed');
    window.scrollTo(0, 0);
    onNavigate?.();
  };

  const handleSelectCategory = (categoryId: string) => {
    setSelectedCategoryId(selectedCategoryId === categoryId ? '' : categoryId);
    setSelectedPost(null);
    setActiveView('feed');
    onNavigate?.();
  };

  const handleSelectTag = (tag: string) => {
    setSelectedTag(selectedTag === tag ? '' : tag);
    setSelectedPost(null);
    setActiveView('feed');
    onNavigate?.();
  };

  const handleCreateCategory = async () => {
    if (!catName.trim()) {
      setAddingCat(false);
      return;
    }
    const created = await createCategory(catName);
    if (created) {
      setCatName('');
      setAddingCat(false);
    }
  };

  const handleCreateTag = async () => {
    if (!tagName.trim()) {
      setAddingTag(false);
      return;
    }
    const created = await createTag(tagName);
    if (created) {
      setTagName('');
      setAddingTag(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Logo + Tên ứng dụng */}
      <button
        type="button"
        onClick={handleGoHome}
        className="flex items-center gap-2.5 text-left group"
      >
        <div className="size-8 rounded-lg bg-fg text-bg grid place-items-center font-semibold transition group-hover:opacity-90">
          B
        </div>
        <span className="font-semibold tracking-tight text-base">Blog</span>
      </button>

      {/* Danh mục */}
      <div>
        <button
          type="button"
          onClick={() => setCatOpen(!catOpen)}
          className="w-full flex items-center justify-between text-sm font-medium py-1.5 text-fg hover:opacity-80"
        >
          <span>Danh mục</span>
          <ChevronUp
            className={`size-4 text-muted-foreground transition-transform ${
              catOpen ? '' : 'rotate-180'
            }`}
          />
        </button>

        {catOpen && (
          <ul className="mt-1 ml-2 border-l border-line">
            {categories.map((c) => {
              const isActive = selectedCategoryId === c.id;
              return (
                <li key={c.id} className="relative">
                  <span className="absolute left-0 top-1/2 w-3 border-t border-line" />
                  <button
                    type="button"
                    onClick={() => handleSelectCategory(c.id)}
                    className={`w-full text-left block pl-5 pr-2 py-1.5 text-sm rounded-r-md transition truncate ${
                      isActive
                        ? 'text-fg font-medium bg-surface2'
                        : 'text-muted-foreground hover:text-fg hover:bg-surface2'
                    }`}
                  >
                    {c.name}
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {/* Thêm danh mục mới */}
        <div className="mt-2">
          {addingCat ? (
            <input
              autoFocus
              disabled={isCreating}
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleCreateCategory();
                } else if (e.key === 'Escape') {
                  setCatName('');
                  setAddingCat(false);
                }
              }}
              onBlur={() => {
                if (!catName.trim()) setAddingCat(false);
              }}
              placeholder="Tên danh mục + Enter..."
              className="w-full rounded-md border border-fg/30 bg-bg px-2.5 py-1.5 text-sm outline-none focus:ring-2 focus:ring-fg/10"
            />
          ) : (
            <button
              type="button"
              onClick={() => setAddingCat(true)}
              className="flex items-center gap-1.5 w-full rounded-md border border-dashed border-line px-2.5 py-1.5 text-sm text-muted-foreground hover:text-fg hover:bg-surface2 hover:border-muted-foreground/50 transition"
            >
              <Plus className="size-3.5 shrink-0" />
              <span className="truncate">Thêm danh mục mới</span>
            </button>
          )}
        </div>
      </div>

      {/* Tag */}
      <div>
        <button
          type="button"
          onClick={() => setTagOpen(!tagOpen)}
          className="w-full flex items-center justify-between text-sm font-medium py-1.5 text-fg hover:opacity-80"
        >
          <span>Tag</span>
          <ChevronUp
            className={`size-4 text-muted-foreground transition-transform ${
              tagOpen ? '' : 'rotate-180'
            }`}
          />
        </button>

        {tagOpen && (
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {tags.map((t) => {
              const displayTag = t.name.startsWith('#') ? t.name : `#${t.name}`;
              const isActive = selectedTag === t.name;
              return (
                <button
                  key={t.id}
                  type="button"
                  title={displayTag}
                  onClick={() => handleSelectTag(t.name)}
                  className={`truncate text-[11px] text-center rounded-full border px-2 py-1 transition ${
                    isActive
                      ? 'border-fg bg-surface2 text-fg font-medium'
                      : 'border-line bg-bg text-muted-foreground hover:text-fg hover:bg-surface2'
                  }`}
                >
                  {displayTag}
                </button>
              );
            })}
          </div>
        )}

        {/* Thêm tag mới */}
        <div className="mt-2">
          {addingTag ? (
            <input
              autoFocus
              disabled={isCreating}
              value={tagName}
              onChange={(e) => setTagName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleCreateTag();
                } else if (e.key === 'Escape') {
                  setTagName('');
                  setAddingTag(false);
                }
              }}
              onBlur={() => {
                if (!tagName.trim()) setAddingTag(false);
              }}
              placeholder="#ten_tag + Enter..."
              className="w-full rounded-full border border-fg/30 bg-bg px-3 py-1 text-xs outline-none focus:ring-2 focus:ring-fg/10"
            />
          ) : (
            <button
              type="button"
              onClick={() => setAddingTag(true)}
              className="flex items-center justify-center gap-1 w-full text-[11px] rounded-full border border-dashed border-line bg-bg text-muted-foreground px-2.5 py-1 hover:text-fg hover:bg-surface2 hover:border-muted-foreground/50 transition"
            >
              <Plus className="size-3 shrink-0" />
              <span className="truncate">#them_tag_moi</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}