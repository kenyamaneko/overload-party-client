import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useAppStore } from '@/stores/appStore'

// Mock localStorage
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

describe('appStore', () => {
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

  it('should have correct initial state', () => {
    const state = useAppStore.getState()
    expect(state.screen).toBe('splash')
    expect(state.maintenanceMessage).toBeNull()
    expect(state.hasCompletedOnboarding).toBe(false)
  })

  it('should set screen', () => {
    useAppStore.getState().setScreen('title')
    expect(useAppStore.getState().screen).toBe('title')
  })

  it('should set maintenance with message and transition screen', () => {
    useAppStore.getState().setMaintenance('Server update', '2026-03-01T00:00:00Z')
    const state = useAppStore.getState()
    expect(state.screen).toBe('maintenance')
    expect(state.maintenanceMessage).toBe('Server update')
    expect(state.maintenanceEndTime).toBe('2026-03-01T00:00:00Z')
  })

  it('should set force update with store URL', () => {
    useAppStore.getState().setForceUpdate('https://store.example.com')
    const state = useAppStore.getState()
    expect(state.screen).toBe('force_update')
    expect(state.storeUrl).toBe('https://store.example.com')
  })

  it('should set onboarding complete and persist to localStorage', () => {
    useAppStore.getState().setOnboardingComplete()
    const state = useAppStore.getState()
    expect(state.hasCompletedOnboarding).toBe(true)
    expect(state.screen).toBe('home')
    expect(localStorageMock.setItem).toHaveBeenCalledWith('op_onboarding_complete', 'true')
  })
})
