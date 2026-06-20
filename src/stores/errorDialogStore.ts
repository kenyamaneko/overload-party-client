import { create } from 'zustand'

interface ErrorDialogState {
  isOpen: boolean
  titleKey: string
  messageKey: string
  showError: (titleKey: string, messageKey: string) => void
  clearError: () => void
}

/** useErrorDialogStore はエラーダイアログの表示状態を管理するストアです */
export const useErrorDialogStore = create<ErrorDialogState>((set) => ({
  isOpen: false,
  titleKey: '',
  messageKey: '',
  showError: (titleKey, messageKey) => set({ isOpen: true, titleKey, messageKey }),
  clearError: () => set({ isOpen: false, titleKey: '', messageKey: '' }),
}))

/**
 * エラーダイアログを表示する。
 * 引数は i18n 翻訳キー（例: 'common:connectionFailed'）を渡すのが基本だが、
 * サーバーからの生エラー文字列もそのまま渡せる。
 * i18next はキーが辞書に存在しなければ文字列をそのまま返すため、どちらでも表示される。
 */
export const showErrorDialog = (titleKey: string, messageKey: string) =>
  useErrorDialogStore.getState().showError(titleKey, messageKey)
