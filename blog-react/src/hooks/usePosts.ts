import { useEffect, useState, useCallback } from 'react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { useBlogStore } from '@/stores/blogStore';
import type { ApiResponse, Post } from '@/types/blog';

export type PostFormPayload = {
    title: string;
    content: string;
    published?: boolean;
    categoryId?: string | null;
    tags?: string[];
};

// Hook lấy post list mỗi khi filter, pagination hoặc trang thay đổi
export function useFetchPosts() {
    const page = useBlogStore((state) => state.page);
    const search = useBlogStore((state) => state.search);
    const selectedCategoryId = useBlogStore((state) => state.selectedCategoryId);
    const selectedTag = useBlogStore((state) => state.selectedTag);

    const setPosts = useBlogStore((state) => state.setPosts);
    const setIsLoading = useBlogStore((state) => state.setIsLoading);
    const setError = useBlogStore((state) => state.setError);

    const fetchPosts = useCallback(
        async (signal?: AbortSignal) => {
            try {
                setIsLoading(true);
                setError(null);

                const params = new URLSearchParams({
                    page: String(page),
                    limit: '10',
                });

                if (search.trim()) params.set('search', search.trim());
                if (selectedCategoryId) params.set('categoryId', selectedCategoryId);
                if (selectedTag) params.set('tag', selectedTag);

                const res = await apiFetch<ApiResponse<Post[]>>(
                    `/api/posts?${params.toString()}`,
                    { signal }
                );

                setPosts(res.data, res.pagination ?? null);
            } catch (err) {
                if (err instanceof Error && err.name === 'AbortError') return;
                setError(err instanceof Error ? err.message : 'Có lỗi xảy ra, vui lòng thử lại!');
            } finally {
                setIsLoading(false);
            }
        },
        [page, search, selectedCategoryId, selectedTag, setPosts, setIsLoading, setError]
    );

    useEffect(() => {
        const controller = new AbortController();
        fetchPosts(controller.signal);
        return () => controller.abort();
    }, [fetchPosts]);

    return { refetch: () => fetchPosts() };
}

// Hook lấy chi tiết post và comments
export function usePostDetail(postId: string | null) {
    const [isLoadingDetail, setIsLoadingDetail] = useState(false);
    const setSelectedPost = useBlogStore((state) => state.setSelectedPost);

    useEffect(() => {
        if (!postId) return;
        const controller = new AbortController();

        async function loadDetail() {
            try {
                setIsLoadingDetail(true);
                const res = await apiFetch<ApiResponse<Post>>(
                    `/api/posts/${postId}`, {
                        signal: controller.signal,
                    }
                );
                setSelectedPost(res.data);
            } catch (err) {
                if (err instanceof Error && err.name === 'AbortError') return;
                toast.error(err instanceof Error ? err.message : 'Không thể tải chi tiết bài viết');
            } finally {
                setIsLoadingDetail(false);
            }
        }

        loadDetail();
        return () => controller.abort();
    }, [postId, setSelectedPost]);

  return { isLoadingDetail };
}

// Hook CRUD post
export function usePostActions() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const addPost = useBlogStore((state) => state.addPost);
    const updatePostInStore = useBlogStore((state) => state.updatePostInStore);
    const removePost = useBlogStore((state) => state.removePost);
    const setActiveView = useBlogStore((state) => state.setActiveView);

    const createPost = async (payload: PostFormPayload): Promise<boolean> => {
        try {
            setIsSubmitting(true);
            const res = await apiFetch<ApiResponse<Post>>('/api/posts', {
                method: 'POST',
                body: JSON.stringify(payload),
            });

            addPost(res.data);
            toast.success('Đăng bài viết thành công!');
            return true;
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Không thể tạo bài viết');
            return false;
        } finally {
            setIsSubmitting(false);
        }
    };

    const updatePost = async (postId: string, payload: PostFormPayload): Promise<boolean> => {
        try {
            setIsSubmitting(true);
            const res = await apiFetch<ApiResponse<Post>>(`/api/posts/${postId}`, {
                method: 'PUT',
                body: JSON.stringify(payload),
            });

            updatePostInStore(res.data);
            toast.success('Đã cập nhật bài viết');
            return true;
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Không thể cập nhật bài viết');
            return false;
        } finally {
            setIsSubmitting(false);
        }
    };

    const deletePost = async (postId: string): Promise<boolean> => {
        try {
            setIsSubmitting(true);
            await apiFetch<void>(`/api/posts/${postId}`, {
                method: 'DELETE',
            });

            removePost(postId);
            setActiveView('feed');
            toast.success('Đã xóa bài viết');
            return true;
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Không thể xóa bài viết');
            return false;
        } finally {
            setIsSubmitting(false);
        }
    };

    return { isSubmitting, createPost, updatePost, deletePost };
}

// Lấy riêng post đã đăng của người dùng
type UserWithPosts = {
  id: string;
  name: string;
  email: string;
  posts?: Post[];
};

export function useMyPosts(userId: string | undefined) {
  const setMyPosts = useBlogStore((state) => state.setMyPosts);

  useEffect(() => {
    if (!userId) {
      setMyPosts([]);
      return;
    }

    const controller = new AbortController();

    async function loadMyPosts() {
      try {
        const res = await apiFetch<ApiResponse<UserWithPosts>>(
          `/api/users/${userId}`,
          { signal: controller.signal }
        );
        setMyPosts(res.data.posts ?? []);
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
        console.error('Lỗi tải bài viết của người dùng:', err);
      }
    }

    loadMyPosts();
    return () => controller.abort();
  }, [userId, setMyPosts]);
}