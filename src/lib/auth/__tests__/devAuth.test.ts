import { describe, it, expect, beforeEach, vi } from 'vitest'
import { devLogin, devLogout, restoreDevAuth } from '@/lib/auth/devAuth'
import { useAuthStore } from '@/stores/authStore'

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

describe('devAuth', () => {
  beforeEach(() => {
    localStorageMock.clear()
    useAuthStore.getState().clearUser()
  })

  it('should login and update authStore', () => {
    devLogin('TestUser')

    const auth = useAuthStore.getState()
    expect(auth.isAuthenticated).toBe(true)
    expect(auth.displayName).toBe('TestUser')
    expect(auth.uid).toContain('dev-')
    expect(auth.idToken).toContain('dev-token-')
    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      'op_dev_auth',
      expect.any(String),
    )
  })

  it('should logout and clear authStore', () => {
    devLogin('TestUser')
    devLogout()

    const auth = useAuthStore.getState()
    expect(auth.isAuthenticated).toBe(false)
    expect(auth.uid).toBeNull()
    expect(auth.displayName).toBeNull()
    expect(localStorageMock.removeItem).toHaveBeenCalledWith('op_dev_auth')
  })

  it('should restore auth from localStorage', () => {
    devLogin('RestoredUser')
    // Clear the store but keep localStorage
    useAuthStore.getState().clearUser()
    expect(useAuthStore.getState().isAuthenticated).toBe(false)

    const restored = restoreDevAuth()
    expect(restored).toBe(true)
    expect(useAuthStore.getState().isAuthenticated).toBe(true)
    expect(useAuthStore.getState().displayName).toBe('RestoredUser')
  })

  it('should return false when no data in localStorage', () => {
    const restored = restoreDevAuth()
    expect(restored).toBe(false)
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
  })

  it('should handle corrupted JSON gracefully', () => {
    localStorageMock.setItem('op_dev_auth', 'not-valid-json{')
    // Re-mock getItem to return the corrupted data
    localStorageMock.getItem.mockReturnValueOnce('not-valid-json{')

    const restored = restoreDevAuth()
    expect(restored).toBe(false)
    expect(localStorageMock.removeItem).toHaveBeenCalledWith('op_dev_auth')
  })
})
