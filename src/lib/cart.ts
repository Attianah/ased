import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = { id: number; qty: number };

type CartState = {
  lines: CartLine[];
  toast: string | null;
  add: (id: number, qty: number, name: string) => void;
  setQty: (id: number, qty: number) => void;
  clear: () => void;
  clearToast: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      toast: null,
      add: (id, qty, name) =>
        set((state) => {
          const existing = state.lines.find((line) => line.id === id);
          const lines = existing
            ? state.lines.map((line) => (line.id === id ? { ...line, qty: line.qty + qty } : line))
            : [...state.lines, { id, qty }];
          return { lines, toast: `${name} added` };
        }),
      setQty: (id, qty) =>
        set((state) => ({
          lines:
            qty < 1
              ? state.lines.filter((line) => line.id !== id)
              : state.lines.map((line) => (line.id === id ? { ...line, qty } : line)),
        })),
      clear: () => set({ lines: [] }),
      clearToast: () => set({ toast: null }),
    }),
    {
      name: "ased-cart-v2",
      partialize: (state) => ({ lines: state.lines }),
    },
  ),
);

export function cartCount(lines: CartLine[]) {
  return lines.reduce((sum, line) => sum + line.qty, 0);
}
