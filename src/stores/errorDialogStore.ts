import { create } from 'zustand'

interface ErrorDialogState {
  open: boolean
  titleKey: string
  messageKey: string
  showError: (titleKey: string, messageKey: string) => void
  clearError: () => void
}

export const useErrorDialogStore = create<ErrorDialogState>((set) => ({
  open: false,
  titleKey: '',
  messageKey: '',
  showError: (titleKey, messageKey) => set({ open: true, titleKey, messageKey }),
  clearError: () => set({ open: false, titleKey: '', messageKey: '' }),
}))

export const showErrorDialog = (titleKey: string, messageKey: string) =>
  useErrorDialogStore.getState().showError(titleKey, messageKey)
