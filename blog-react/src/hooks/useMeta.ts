import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { useBlogStore } from '@/stores/blogStore';
import type { ApiResponse, Category, Tag } from '@/types/blog';

export function useMeta() {
    const setCategories = useBlogStore((state) => state.setCategories);
    const setTags = useBlogStore((state) => state.setTags);

    useEffect(() => {
        const controller = new AbortController();

        async function fetchMeta() {
            try {
                const [catRes, tagRes] = await Promise.all([
                    apiFetch<ApiResponse<Category[]>>('/api/categories', {
                        signal: controller.signal,
                    }),
                    apiFetch<ApiResponse<Tag[]>>('/api/tags', {
                        signal: controller.signal,
                    }),
                ]);

                setCategories(catRes.data);
                setTags(tagRes.data);
            } catch (err) {
                if (err instanceof Error && err.name === 'AbortError') return;
                console.error('Lỗi tải danh mục/thẻ:', err);
            }
        }

        fetchMeta();
        return () => controller.abort();
    }, [setCategories, setTags]);
}

export function useMetaActions() {
  const [isCreating, setIsCreating] = useState(false);
  const addCategoryToStore = useBlogStore((state) => state.addCategoryToStore);
  const addTagToStore = useBlogStore((state) => state.addTagToStore);

  const createCategory = async (rawName: string): Promise<Category | null> => {
    const name = rawName.trim();
    if (!name) return null;

    try {
      setIsCreating(true);
      const res = await apiFetch<ApiResponse<Category>>('/api/categories', {
        method: 'POST',
        body: JSON.stringify({ name }),
      });

      addCategoryToStore(res.data);
      toast.success(`Đã thêm danh mục "${res.data.name}"`);
      return res.data;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể tạo danh mục');
      return null;
    } finally {
      setIsCreating(false);
    }
  };

  const createTag = async (rawName: string): Promise<Tag | null> => {
    // Chuẩn hóa: bỏ dấu '#' đầu chuỗi và thay khoảng trắng bằng '_'
    const name = rawName.trim().replace(/^#+/, '').replace(/\s+/g, '_');
    if (!name) return null;

    try {
      setIsCreating(true);
      const res = await apiFetch<ApiResponse<Tag>>('/api/tags', {
        method: 'POST',
        body: JSON.stringify({ name }),
      });

      addTagToStore(res.data);
      toast.success(`Đã thêm thẻ #${res.data.name}`);
      return res.data;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không thể tạo thẻ');
      return null;
    } finally {
      setIsCreating(false);
    }
  };

  return { isCreating, createCategory, createTag };
}