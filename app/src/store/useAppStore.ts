import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/types";

interface AppState {
  token: string | null;
  currentUser: User | null;
  isAuthenticated: boolean;
  setSession: (token: string, user: User) => void;
  updateUser: (patch: Partial<User>) => void;
  logout: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      token: null,
      currentUser: null,
      isAuthenticated: false,

      setSession: (token, user) => set({ token, currentUser: user, isAuthenticated: true }),
      updateUser: (patch) =>
        set((s) => (s.currentUser ? { currentUser: { ...s.currentUser, ...patch } } : s)),
      logout: () => set({ token: null, currentUser: null, isAuthenticated: false }),
    }),
    { name: "cosmora_session" },
  ),
);
