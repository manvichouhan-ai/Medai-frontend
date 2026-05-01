import { api, tokenStore } from "@/lib/api";
import type { Role, User } from "@/types";

interface AuthResponse { user: User; token: string }

export const AuthApi = {
  async login(email: string, password: string) {
    const data = await api.post<AuthResponse>("/auth/login", { email, password });
    tokenStore.set(data.token);
    return data;
  },
  async register(payload: {
    email: string;
    password: string;
    fullName: string;
    role?: Role;
    phone?: string;
    timezone?: string;
  }) {
    const data = await api.post<AuthResponse>("/auth/register", payload);
    tokenStore.set(data.token);
    return data;
  },
  async refresh() {
    const data = await api.post<{ token: string }>("/auth/refresh");
    if (data?.token) tokenStore.set(data.token);
    return data;
  },
  async logout() {
    try { await api.post<void>("/auth/logout"); } catch { /* ignore */ }
    tokenStore.clear();
  },
  me: () => api.get<User>("/users/me"),
  updateMe: (patch: Partial<User>) => api.patch<User>("/users/me", patch),
};
