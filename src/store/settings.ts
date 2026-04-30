import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SettingsState {
  leadTime: 5 | 10 | 15 | 30;
  push: boolean;
  sms: boolean;
  email: boolean;
  quietStart: string;
  quietEnd: string;
  update: (patch: Partial<Omit<SettingsState, "update">>) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      leadTime: 15,
      push: true,
      sms: false,
      email: true,
      quietStart: "22:00",
      quietEnd: "07:00",
      update: (patch) => set((state) => ({ ...state, ...patch })),
    }),
    { name: "medai-settings" }
  )
);
