import { useEffect } from 'react';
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