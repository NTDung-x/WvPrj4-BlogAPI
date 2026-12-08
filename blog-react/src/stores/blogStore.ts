import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
    Post,
    Category,
    Tag,
    Comment,
    PaginationMeta,
} from '@/types/blog';

export type ActiveView = 'feed' | 'detail';

type BlogState = {
    // Dữ liệu chính
    posts: Post[];
    myPosts: Post[];
    pagination: PaginationMeta | null;
    selectedPost: Post | null;
    categories: Category[];
    tags: Tag[];

    // Tương tác lưu cục bộ (localStorage)
    likedPostIds: string[];
    savedPostIds: string[];

    // Bộ lọc & Phân trang
    search: string;
    selectedCategoryId: string;
    selectedTag: string;
    page: number;

    // Trạng thái tải, Lỗi & Điều hướng
    isLoading: boolean;
    error: string | null;
    activeView: ActiveView;

    // Actions cập nhật dữ liệu
    setPosts: (posts: Post[], pagination?: PaginationMeta | null) => void;
    setMyPosts: (posts: Post[]) => void;
    setSelectedPost: (post: Post | null) => void;
    setCategories: (categories: Category[]) => void;
    setTags: (tags: Tag[]) => void;
    addCategoryToStore: (category: Category) => void;
    addTagToStore: (tag: Tag) => void;

    // Actions Tim & Lưu bài viết
    toggleLike: (postId: string) => void;
    toggleSave: (postId: string) => void;

    // Actions bộ lọc
    setSearch: (search: string) => void;
    setSelectedCategoryId: (categoryId: string) => void;
    setSelectedTag: (tag: string) => void;
    setPage: (page: number) => void;
    resetFilters: () => void;

    // Actions trạng thái & điều hướng
    setIsLoading: (isLoading: boolean) => void;
    setError: (error: string | null) => void;
    setActiveView: (view: ActiveView) => void;

    // Actions đồng bộ mảng bất biến cho Post & Comment
    addPost: (newPost: Post) => void;
    updatePostInStore: (updatedPost: Post) => void;
    removePost: (postId: string) => void;
    addCommentToSelectedPost: (comment: Comment) => void;
    updateCommentInSelectedPost: (updatedComment: Comment) => void;
    removeCommentFromSelectedPost: (commentId: string) => void;
};

export const useBlogStore = create<BlogState>()(
    persist(
        (set) => ({
            posts: [],
            myPosts: [],
            pagination: null,
            selectedPost: null,
            categories: [],
            tags: [],

            likedPostIds: [],
            savedPostIds: [],

            search: '',
            selectedCategoryId: '',
            selectedTag: '',
            page: 1,

            isLoading: false,
            error: null,
            activeView: 'feed',

            setPosts: (posts, pagination = null) => set({ posts, pagination }),
            setMyPosts: (myPosts) => set({ myPosts }),
            setSelectedPost: (selectedPost) => set({ selectedPost }),
            setCategories: (categories) => set({ categories }),
            setTags: (tags) => set({ tags }),

            addCategoryToStore: (category) =>
                set((state) => ({
                    categories: state.categories.some((c) => c.id === category.id)
                        ? state.categories
                        : [...state.categories, category],
                })),

            addTagToStore: (tag) =>
                set((state) => ({
                    tags: state.tags.some((t) => t.id === tag.id)
                        ? state.tags
                        : [...state.tags, tag],
                })),

            toggleLike: (postId) =>
                set((state) => ({
                    likedPostIds: state.likedPostIds.includes(postId)
                        ? state.likedPostIds.filter((id) => id !== postId)
                        : [...state.likedPostIds, postId],
                })),

            toggleSave: (postId) =>
                set((state) => ({
                    savedPostIds: state.savedPostIds.includes(postId)
                        ? state.savedPostIds.filter((id) => id !== postId)
                        : [...state.savedPostIds, postId],
                })),

            setSearch: (search) => set({ search, page: 1 }),
            setSelectedCategoryId: (selectedCategoryId) =>
                set({ selectedCategoryId, page: 1 }),
            setSelectedTag: (selectedTag) => set({ selectedTag, page: 1 }),
            setPage: (page) => set({ page }),
            resetFilters: () =>
                set({ search: '', selectedCategoryId: '', selectedTag: '', page: 1 }),

            setIsLoading: (isLoading) => set({ isLoading }),
            setError: (error) => set({ error }),
            setActiveView: (activeView) => set({ activeView }),

            addPost: (newPost) =>
                set((state) => ({
                    posts: [newPost, ...state.posts],
                    myPosts: [newPost, ...state.myPosts],
                })),

            updatePostInStore: (updatedPost) =>
                set((state) => ({
                    posts: state.posts.map((post) =>
                        post.id === updatedPost.id ? { ...post, ...updatedPost } : post
                    ),
                    myPosts: state.myPosts.map((post) =>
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
                    myPosts: state.myPosts.filter((post) => post.id !== postId),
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
        }),
        {
            name: 'blog-ui-storage',
            partialize: (state) => ({
                likedPostIds: state.likedPostIds,
                savedPostIds: state.savedPostIds,
            }),
        }
    )
);