import { create } from "zustand";
import { persist } from "zustand/middleware";
import { AuthApi } from "@/api/auth";
import { tokenStore } from "@/lib/api";
import type { Role, User } from "@/types";

interface AuthState {
  user: User | null;
  hydrated: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (input: {
    email: string;
    password: string;
    fullName: string;
    role?: Role;
    phone?: string;
    timezone?: string;
  }) => Promise<User>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
  updateProfile: (patch: Partial<User>) => Promise<User>;
  setHydrated: (v: boolean) => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      hydrated: false,
      setHydrated: (v) => set({ hydrated: v }),
      login: async (email, password) => {
        const { user } = await AuthApi.login(email, password);
        set({ user });
        return user;
      },
      register: async (input) => {
        const { user } = await AuthApi.register(input);
        set({ user });
        return user;
      },
      logout: async () => {
        await AuthApi.logout();
        set({ user: null });
      },
      refreshMe: async () => {
        if (!tokenStore.get()) {
          set({ user: null });
          return;
        }
        try {
          const u = await AuthApi.me();
          set({ user: u });
        } catch {
          tokenStore.clear();
          set({ user: null });
        }
      },
      updateProfile: async (patch) => {
        const u = await AuthApi.updateMe(patch);
        set({ user: u });
        return u;
      },
    }),
    {
      name: "medai-auth",
      partialize: (s) => ({ user: s.user }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);
