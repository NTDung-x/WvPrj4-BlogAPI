export type User = {
    id: string;
    name: string;
    email: string;
    createdAt?: string;
    updatedAt?: string;
};

export type Category = {
    id: string;
    name: string;
    _count?: {
        posts: number;
    };
};

export type Tag = {
    id: string;
    name: string;
    _count?: {
        posts: number;
    };
};

export type PostTag = {
    postId: string;
    tagId: string;
    tag?: {
        id: string;
        name: string;
    };
};

export type Post = {
    id: string;
    title: string;
    slug: string;
    content: string;
    published: boolean;
    authorId: string;
    categoryId: string | null;
    createdAt: string;
    updatedAt: string;
    author: {
        id: string;
        name: string;
        email?: string;
    };
    category: Category | null;
    tags: PostTag[];
    _count?: {
        comments: number;
    };
    comments?: Comment[];
};

export type Comment = {
    id: string;
    content: string;
    postId: string;
    authorId: string;
    createdAt: string;
    author: {
        id: string;
        name: string;

    };
};

export type PaginationMeta = {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
};

// Khung JSON response
export type ApiResponse<T> = {
    success: boolean;
    message?: string;
    count?: number;
    pagination?: PaginationMeta;
    data?: T;
};
