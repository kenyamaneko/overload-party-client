import { create } from 'zustand'

interface ErrorDialogState {
  open: boolean
  title: string
  message: string
  showError: (title: string, message: string) => void
  clearError: () => void
}

export const useErrorDialogStore = create<ErrorDialogState>((set) => ({
  open: false,
  title: '',
  message: '',
  showError: (title, message) => set({ open: true, title, message }),
  clearError: () => set({ open: false, title: '', message: '' }),
}))

export const showErrorDialog = (title: string, message: string) =>
  useErrorDialogStore.getState().showError(title, message)
