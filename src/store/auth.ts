import { create } from "zustand";
import { persist } from "zustand/middleware";
import { MOCK_USERS } from "@/mock";
import { User } from "@/types";

interface AuthState {
  user: User | null;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: async (email, password) => {
        await new Promise((r) => setTimeout(r, 600));
        const entry = MOCK_USERS[email.toLowerCase().trim()];
        if (!entry || entry.password !== password) {
          throw new Error("Invalid email or password");
        }
        set({ user: entry.user });
        return entry.user;
      },
      logout: () => set({ user: null }),
    }),
    { name: "medai-auth" }
  )
);