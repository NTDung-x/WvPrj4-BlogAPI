import { useAuthStore } from '@/stores/authStore';

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

async function tryRefreshToken(): Promise<string | null> {
  const { currentUser, refreshToken, setAuth, logout } = useAuthStore.getState();
  if (!refreshToken || !currentUser) return null;

  try {
    const res = await fetch('${API_BASE_URL}/api/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) {
      logout();
      return null;
    }
    const json = await res.json();
    setAuth(currentUser, json.data.accessToken, json.data.refreshToken);
    return json.data.accessToken;
  } catch {
    logout();
    return null;
  }
}

export async function apiFetch<T>(
    endpoint: string,
    options: RequestInit = {},
    isRefreshing = false
): Promise<T> {
    const token = useAuthStore.getState().accessToken;

    const headers = new Headers(options.headers);
    if (!headers.has('Content-Type') && options.body) {
        headers.set('Content-Type', 'application/json');
    }
    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    // accessToken hết hạn, phát lỗi 401, thử xin cấp lại token
    if (response.status === 401 && token && !isRefreshing) {
        const newToken = await tryRefreshToken();
        if (newToken) {
            return apiFetch<T>(endpoint, options, true);
        }
    }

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
        throw new Error(data?.message || `Server error ${response.status}`);
    }
    return data as T;
}