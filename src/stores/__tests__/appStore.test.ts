import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useAppStore } from '@/stores/appStore'

// localStorage のモック
const localStorageMock = (() => {
  let store: Record<string, string> = {}
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => { store[key] = value }),
    removeItem: vi.fn((key: string) => { delete store[key] }),
    clear: vi.fn(() => { store = {} }),
  }
})()

Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock })

describe('アプリ状態ストア', () => {
  beforeEach(() => {
    localStorageMock.clear()
    useAppStore.setState({
      screen: 'splash',
      maintenanceMessage: null,
      maintenanceEndTime: null,
      storeUrl: null,
      hasCompletedOnboarding: false,
    })
  })

  it('初期状態はスプラッシュ画面で、メンテナンスメッセージが無く、オンボーディング未完了', () => {
    const state = useAppStore.getState()
    expect(state.screen).toBe('splash')
    expect(state.maintenanceMessage).toBeNull()
    expect(state.hasCompletedOnboarding).toBe(false)
  })

  it('画面をタイトルに切り替えられる', () => {
    useAppStore.getState().setScreen('title')
    expect(useAppStore.getState().screen).toBe('title')
  })

  it('メンテナンスを設定すると、メンテナンス画面になりメッセージと終了時刻を保持する', () => {
    useAppStore.getState().setMaintenance('Server update', '2026-03-01T00:00:00Z')
    const state = useAppStore.getState()
    expect(state.screen).toBe('maintenance')
    expect(state.maintenanceMessage).toBe('Server update')
    expect(state.maintenanceEndTime).toBe('2026-03-01T00:00:00Z')
  })

  it('強制アップデートを設定すると、強制アップデート画面になりストア URL を保持する', () => {
    useAppStore.getState().setForceUpdate('https://store.example.com')
    const state = useAppStore.getState()
    expect(state.screen).toBe('force_update')
    expect(state.storeUrl).toBe('https://store.example.com')
  })

  it('オンボーディングを完了すると、ホーム画面へ移り localStorage に op_onboarding_complete を保存する', () => {
    useAppStore.getState().setOnboardingComplete()
    const state = useAppStore.getState()
    expect(state.hasCompletedOnboarding).toBe(true)
    expect(state.screen).toBe('home')
    expect(localStorageMock.setItem).toHaveBeenCalledWith('op_onboarding_complete', 'true')
  })
})
