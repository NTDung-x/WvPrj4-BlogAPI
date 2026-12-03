import { useAuthStore } from '@/stores/authStore';

export async function apiFetch<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    const token = useAuthStore.getState().accessToken;

    const headers = new Headers(options.headers);
    if (!headers.has('Content-Type') && options.body) {
        headers.set('Content-Type', 'application/json');
    }
    if (token) {
        headers.set('Authorization', 'Bearer ${token}');
    }

    const response = await fetch(endpoint, {
        ...options,
        headers,
    });

    // Xử lý API Delete
    if (response.status === 204) {
        return undefined as T;
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        // Xử lý status 401
        if (response.status === 401 && token) {
            useAuthStore.getState().logout();
        }
        throw new Error(data?.message || 'Server error ${response.status}');
    }
    return data as T;
}