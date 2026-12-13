"use client";

import { create } from "zustand";
import type { ActionCenterItem, AppMode } from "@/types/kws";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: "success" | "info" | "warning" | "error";
}

interface UiState {
  appMode: AppMode;
  setAppMode: (mode: AppMode) => void;
  askBillieOpen: boolean;
  askBillieInitialPrompt: string;
  askBillieContextCallId: string | null;
  openAskBillie: (prompt?: string, callId?: string | null) => void;
  closeAskBillie: () => void;
  actionDrawerItem: ActionCenterItem | null;
  openActionDrawer: (item: ActionCenterItem) => void;
  closeActionDrawer: () => void;
  historyCollapsed: boolean;
  toggleHistoryCollapsed: () => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  appMode: "demo",
  setAppMode: (appMode) => set({ appMode }),
  askBillieOpen: false,
  askBillieInitialPrompt: "Show interested clinics from this week.",
  askBillieContextCallId: null,
  openAskBillie: (prompt, callId = null) =>
    set((state) => ({
      askBillieOpen: true,
      askBillieInitialPrompt:
        prompt && prompt.trim().length > 0
          ? prompt
          : state.askBillieInitialPrompt,
      askBillieContextCallId: callId,
    })),
  closeAskBillie: () => set({ askBillieOpen: false }),
  actionDrawerItem: null,
  openActionDrawer: (item) => set({ actionDrawerItem: item }),
  closeActionDrawer: () => set({ actionDrawerItem: null }),
  historyCollapsed: false,
  toggleHistoryCollapsed: () =>
    set((state) => ({ historyCollapsed: !state.historyCollapsed })),
  toasts: [],
  pushToast: (toast) =>
    set((state) => ({
      toasts: [
        ...state.toasts.slice(-3),
        { ...toast, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}` },
      ],
    })),
  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));
