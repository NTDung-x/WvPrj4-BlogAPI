import { useState } from 'react';
import { toast } from 'sonner';
import { apiFetch } from '@/lib/api';
import { useBlogStore } from '@/stores/blogStore';
import type { ApiResponse, Comment } from '@/types/blog';

export function useComments() {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const addCommentToSelectedPost = useBlogStore(
        (state) => state.addCommentToSelectedPost
    );
    const updateCommentInSelectedPost = useBlogStore(
        (state) => state.updateCommentInSelectedPost
    );
    const removeCommentFromSelectedPost = useBlogStore(
        (state) => state.removeCommentFromSelectedPost
    );

    const addComment = async (postId: string, content: string): Promise<boolean> => {
        try {
            setIsSubmitting(true);
            const res = await apiFetch<ApiResponse<Comment | null>>(
                `/api/posts/${postId}/comments`, {
                    method: 'POST',
                    body: JSON.stringify({ content }),
                }
            );

            // Backend trả về null nếu nội dung rỗng hoặc toàn dấu cách
            if (!res.data) {
                toast.warning(res.message || 'Nội dung bình luận không được để trống');
                return false;
            }

            addCommentToSelectedPost(res.data);
            toast.success('Đã gửi bình luận');
            return true;
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Không thể gửi bình luận');
            return false;
        } finally {
            setIsSubmitting(false);
        }
    };

    const updateComment = async (commentId: string, content: string): Promise<boolean> => {
        try {
            setIsSubmitting(true);
            const res = await apiFetch<ApiResponse<Comment>>(`/api/comments/${commentId}`, {
                method: 'PUT',
                body: JSON.stringify({ content }),
            });

            updateCommentInSelectedPost(res.data);
            toast.success('Đã cập nhật bình luận');
            return true;
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Không thể sửa bình luận');
            return false;
        } finally {
            setIsSubmitting(false);
        }
    };

    const deleteComment = async (commentId: string): Promise<boolean> => {
        try {
            setIsSubmitting(true);
            await apiFetch<void>(`/api/comments/${commentId}`, {
                method: 'DELETE',
            });

            removeCommentFromSelectedPost(commentId);
            toast.success('Đã xóa bình luận');
            return true;
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Không thể xóa bình luận');
            return false;
        } finally {
            setIsSubmitting(false);
        }
    };

    return { isSubmitting, addComment, updateComment, deleteComment };
}