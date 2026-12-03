import { create } from 'zustand';
import type {
    Post,
    Category,
    Tag,
    Comment,
    PaginationMeta,
} from '@/types/blog';

export type ActiveView = 'feed' | 'detail' | 'auth';
export type ThemeMode = 'light' | 'dark';

type BlogState = {
    // Dữ liệu chính
    posts: Post[];
    pagination: PaginationMeta | null;
    selectedPost: Post | null;
    categories: Category[];
    tags: Tag[];

    // Bộ lọc & Phân trang
    search: string;
    selectedCategoryId: string;
    selectedTag: string;
    page: number;

    // Trạng thái tải & Lỗi
    isLoading: boolean;
    error: string | null;

    // Tùy chỉnh giao diện & Điều hướng màn hình (không cần Router)
    activeView: ActiveView;
    theme: ThemeMode;

    // Actions cập nhật dữ liệu
    setPosts: (posts: Post[], pagination?: PaginationMeta | null) => void;
    setSelectedPost: (post: Post | null) => void;
    setCategories: (categories: Category[]) => void;
    setTags: (tags: Tag[]) => void;

    // Actions cập nhật bộ lọc
    setSearch: (search: string) => void;
    setSelectedCategoryId: (categoryId: string) => void;
    setSelectedTag: (tag: string) => void;
    setPage: (page: number) => void;
    resetFilters: () => void;

    // Actions trạng thái & giao diện
    setIsLoading: (isLoading: boolean) => void;
    setError: (error: string | null) => void;
    setActiveView: (view: ActiveView) => void;
    toggleTheme: () => void;

    // Actions thao tác mảng bất biến (Immutability) cho Post & Comment
    addPost: (newPost: Post) => void;
    updatePostInStore: (updatedPost: Post) => void;
    removePost: (postId: string) => void;
    addCommentToSelectedPost: (comment: Comment) => void;
    updateCommentInSelectedPost: (updatedComment: Comment) => void;
    removeCommentFromSelectedPost: (commentId: string) => void;
};

export const useBlogStore = create<BlogState>((set) => ({
    posts: [],
    pagination: null,
    selectedPost: null,
    categories: [],
    tags: [],

    search: '',
    selectedCategoryId: '',
    selectedTag: '',
    page: 1,

    isLoading: false,
    error: null,

    activeView: 'feed',
    theme: 'light',

    setPosts: (posts, pagination = null) => set({ posts, pagination }),
    setSelectedPost: (selectedPost) => set({ selectedPost }),
    setCategories: (categories) => set({ categories }),
    setTags: (tags) => set({ tags }),

    setSearch: (search) => set({ search, page: 1 }), // Đổi từ khóa thì tự về trang 1
    setSelectedCategoryId: (selectedCategoryId) =>
        set({ selectedCategoryId, page: 1 }),
    setSelectedTag: (selectedTag) => set({ selectedTag, page: 1 }),
    setPage: (page) => set({ page }),
    resetFilters: () =>
        set({ search: '', selectedCategoryId: '', selectedTag: '', page: 1 }),

    setIsLoading: (isLoading) => set({ isLoading }),
    setError: (error) => set({ error }),
    setActiveView: (activeView) => set({ activeView }),

    toggleTheme: () =>
        set((state) => {
            const nextTheme = state.theme === 'light' ? 'dark' : 'light';
            // Gắn/gỡ class 'dark' trực tiếp lên thẻ <html> để ShadcnUI tự đổi màu
            document.documentElement.classList.toggle('dark', nextTheme === 'dark');
            return { theme: nextTheme };
        }),

    addPost: (newPost) =>
        set((state) => ({
            posts: [newPost, ...state.posts],
        })),

    updatePostInStore: (updatedPost) =>
        set((state) => ({
            posts: state.posts.map((post) =>
                post.id === updatedPost.id ? { ...post, ...updatedPost } : post
            ),
            selectedPost:
                state.selectedPost?.id === updatedPost.id
                ? { ...state.selectedPost, ...updatedPost }
                : state.selectedPost,
        })),

    removePost: (postId) =>
        set((state) => ({
            posts: state.posts.filter((post) => post.id !== postId),
            selectedPost:
                state.selectedPost?.id === postId ? null : state.selectedPost,
        })),

    addCommentToSelectedPost: (comment) =>
        set((state) => {
            if (!state.selectedPost) return state;
            return {
                selectedPost: {
                ...state.selectedPost,
                comments: [comment, ...(state.selectedPost.comments || [])],
                },
            };
        }),

    updateCommentInSelectedPost: (updatedComment) =>
        set((state) => {
            if (!state.selectedPost || !state.selectedPost.comments) return state;
            return {
                selectedPost: {
                    ...state.selectedPost,
                    comments: state.selectedPost.comments.map((c) =>
                        c.id === updatedComment.id ? updatedComment : c
                    ),
                },
            };
        }),

    removeCommentFromSelectedPost: (commentId) =>
        set((state) => {
            if (!state.selectedPost || !state.selectedPost.comments) return state;
            return {
                selectedPost: {
                    ...state.selectedPost,
                    comments: state.selectedPost.comments.filter(
                        (c) => c.id !== commentId
                    ),
                },
            };
        }),
}));