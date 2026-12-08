import { z } from 'zod';

export const loginSchema = z.object({
    email: z.string().trim().min(1, 'Email không được để trống').email('Email không hợp lệ'),
    password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
});

export const registerSchema = z.object({
    name: z.string().trim().min(1, 'Tên không được để trống'),
    email: z.string().trim().min(1, 'Email không được để trống').email('Email không hợp lệ'),
    password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
});

export const postSchema = z.object({
    title: z.string().trim().min(1, 'Tiêu đề không được để trống').max(200, 'Tiêu đề không được vượt quá 200 ký tự'),
    content: z.string().trim().min(1, 'Nội dung không được để trống'),
    published: z.boolean(),
    categoryId: z.string().optional(),
    tagsInput: z.string().optional(), // Chuỗi thẻ nhập vào, VD: "tag1, tag2, tag3"
});

export const commentSchema = z.object({
    content: z.string().trim(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type PostFormValues = z.infer<typeof postSchema>;
export type CommentFormValues = z.infer<typeof commentSchema>;