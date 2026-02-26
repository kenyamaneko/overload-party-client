import { create } from 'zustand'
import { devtools } from 'zustand/middleware'

export type ToastType = 'error' | 'success' | 'info'

export interface Toast {
  id: string
  type: ToastType
  message: string
}

export interface ToastState {
  toasts: Toast[]
  addToast: (type: ToastType, message: string) => void
  removeToast: (id: string) => void
}

const MAX_TOASTS = 3

export const useToastStore = create<ToastState>()(
  devtools(
    (set, get) => ({
      toasts: [],

      addToast: (type, message) => {
        const id = crypto.randomUUID()
        const toast: Toast = { id, type, message }

        const current = get().toasts
        const updated = current.length >= MAX_TOASTS
          ? [...current.slice(1), toast]
          : [...current, toast]

        set({ toasts: updated }, undefined, 'toast/add')

        setTimeout(() => {
          get().removeToast(id)
        }, 4000)
      },

      removeToast: (id) => {
        set(
          { toasts: get().toasts.filter((t) => t.id !== id) },
          undefined,
          'toast/remove',
        )
      },
    }),
    { name: 'ToastStore' },
  ),
)

export const showToast = (type: ToastType, message: string) =>
  useToastStore.getState().addToast(type, message)
