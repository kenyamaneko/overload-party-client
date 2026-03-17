import { describe, it, expect, vi, beforeEach } from 'vitest'
import { apiGet, apiPost } from '@/lib/api/client'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

// Mock import.meta.env
vi.stubGlobal('import.meta', { env: { VITE_API_BASE_URL: 'http://test:8080' } })

describe('apiGet', () => {
  beforeEach(() => {
    mockFetch.mockReset()
  })

  it('should return ok response for successful request', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ status: 'ok' }),
    })

    const res = await apiGet<{ status: string }>('/api/v1/health')
    expect(res.ok).toBe(true)
    expect(res.data).toEqual({ status: 'ok' })
    expect(res.status).toBe(200)
  })

  it('should return error for non-ok response', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
    })

    const res = await apiGet('/api/v1/health')
    expect(res.ok).toBe(false)
    expect(res.error).toBe('HTTP 500')
    expect(res.status).toBe(500)
  })

  it('should handle network error gracefully', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network error'))

    const res = await apiGet('/api/v1/health')
    expect(res.ok).toBe(false)
    expect(res.error).toBe('Network error')
    expect(res.status).toBe(0)
  })
})

describe('apiPost', () => {
  beforeEach(() => {
    mockFetch.mockReset()
  })

  it('should send POST with JSON body', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({ id: '1', name: 'Test' }),
    })

    const res = await apiPost<{ id: string; name: string }>('/api/v1/players/name', { name: 'Test' })
    expect(res.ok).toBe(true)
    expect(res.data).toEqual({ id: '1', name: 'Test' })

    expect(mockFetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/v1/players/name'),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ name: 'Test' }),
      }),
    )
  })

  it('should handle POST failure', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Connection refused'))

    const res = await apiPost('/api/v1/players/name', { name: 'Test' })
    expect(res.ok).toBe(false)
    expect(res.error).toBe('Connection refused')
  })
})

describe('Authorization header', () => {
  beforeEach(() => {
    mockFetch.mockReset()
  })

  it('should include Authorization header when token exists', async () => {
    // Mock authStore to return a token
    const { useAuthStore } = await import('@/stores/authStore')
    useAuthStore.setState({ idToken: 'test-firebase-token' })

    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({}),
    })

    await apiGet('/api/v1/player')

    expect(mockFetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer test-firebase-token',
        }),
      }),
    )

    // Reset
    useAuthStore.setState({ idToken: null })
  })

  it('should not include Authorization header when no token', async () => {
    const { useAuthStore } = await import('@/stores/authStore')
    useAuthStore.setState({ idToken: null })

    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({}),
    })

    await apiGet('/api/v1/health')

    const call = mockFetch.mock.calls[0]!
    const headers = call[1]?.headers as Record<string, string>
    expect(headers.Authorization).toBeUndefined()
  })

  it('should include Content-Type header', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: async () => ({}),
    })

    await apiPost('/api/v1/test', { key: 'value' })

    expect(mockFetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        headers: expect.objectContaining({
          'Content-Type': 'application/json',
        }),
      }),
    )
  })
})
