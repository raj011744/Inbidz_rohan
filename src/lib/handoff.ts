import { create } from "zustand";

/** Carries a finished design to the enquiry form. Held in memory only, so a refresh clears it. */
export type Handoff = { dimensions: string; summary: string; preview: string | null };
export const useHandoff = create<{ design: Handoff | null; set: (d: Handoff | null) => void }>((set) => ({
  design: null,
  set: (design) => set({ design }),
}));
