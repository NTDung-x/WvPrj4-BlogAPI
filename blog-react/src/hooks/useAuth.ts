import { useState } from 'react';
import { toast } from 'sonner';
import { apiFetch } from  '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { useBlogStore } from '@/stores/blogStore';
import type { ApiResponse, User } from '@/types/blog';

type LoginPayload = {
    email: string;
    password: string;
}

type RegisterPayload = {
    name: string;
    email: string;
    password: string;
}

type LoginResponseData = {
    user: User;
    accessToken: string;
    refreshToken: string;
}

export function useAuth() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const setAuth = useAuthStore((state) => state.setAuth);
    const logoutStore = useAuthStore((state) => state.logout);
    const setActiveView = useBlogStore((state) => state.setActiveView);

    const login = async (payload: LoginPayload): Promise<boolean> => {
        try {
            setIsSubmitting(true);
            const res = await apiFetch<ApiResponse<LoginResponseData>>('/api/auth/login', {
                method: 'POST',
                body: JSON.stringify(payload),
            });

            setAuth(res.data.user, res.data.accessToken, res.data.refreshToken);
            toast.success(`Chào mừng trở lại, ${res.data.user.name}!`);
            setActiveView('feed');
            return true;
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Đăng nhập thất bại, vui lòng thử lại!');
            return false;
        } finally {
            setIsSubmitting(false);
        }
    };

    const register = async (payload: RegisterPayload): Promise<boolean> => {
        try {
            setIsSubmitting(true);
            const res = await apiFetch<ApiResponse<User>>('/api/auth/register', {
                method: 'POST',
                body: JSON.stringify(payload),
            });

            toast.success(res.message || 'Đăng ký thành công! Vui lòng đăng nhập để tiếp tục.');
            return true;
        } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Đăng ký thất bại, vui lòng thử lại!');
            return false;
        } finally {
            setIsSubmitting(false);
        }
    };

    const logout = async () => {
        try {
            await apiFetch('api/auth/logout', { method: 'POST' });
        } finally {
            logoutStore();
            setActiveView('feed');
            toast.info('Đã đăng xuất!');
        }
    };

    return { isSubmitting, login, register, logout };
}