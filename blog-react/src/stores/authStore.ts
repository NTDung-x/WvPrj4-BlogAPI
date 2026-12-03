import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types/blog';

type AuthState = {
    currentUser: User | null;
    accessToken: string | null;
    refreshToken: string | null;
    setAuth: (user: User, accessToken: string, refreshToken: string) => void;
    updateCurrentUser: (user: User) => void;
    logout: () => void;
};

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            currentUser: null,
            accessToken: null,
            refreshToken: null,

            setAuth: (currentUser, accessToken, refreshToken) => 
                set({ currentUser, accessToken, refreshToken }),

            updateCurrentUser: (currentUser) => set({ currentUser }),

            logout: () =>
                set({ currentUser: null, accessToken: null, refreshToken: null }),
        }),
        {
            name: 'blog-auth-storage',
        }
    )
);