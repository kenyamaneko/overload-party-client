import { useAuthStore } from '@/stores/authStore'

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:9001'

export interface ApiResponse<T> {
  ok: boolean
  data?: T
  error?: string
  status: number
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  timeoutMs = 5000,
): Promise<ApiResponse<T>> {
  const token = useAuthStore.getState().idToken
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers ?? {}),
      },
      signal: controller.signal,
    })
    clearTimeout(timer)

    if (!res.ok) {
      // 401 はトークン失効を意味するため、ユーザー情報をクリアしてログアウト状態へ遷移させる
      if (res.status === 401) {
        useAuthStore.getState().clearUser()
      }
      return { ok: false, error: `HTTP ${res.status}`, status: res.status }
    }
    const data = (await res.json()) as T
    return { ok: true, data, status: res.status }
  } catch (e) {
    clearTimeout(timer)
    const message = e instanceof Error ? e.message : 'Unknown error'
    return { ok: false, error: message, status: 0 }
  }
}

export const apiGet = <T>(path: string, timeoutMs?: number): Promise<ApiResponse<T>> =>
  request<T>(path, {}, timeoutMs)

export const apiPost = <T>(
  path: string,
  body?: unknown,
  timeoutMs?: number,
): Promise<ApiResponse<T>> =>
  request<T>(
    path,
    { method: 'POST', body: body != null ? JSON.stringify(body) : undefined },
    timeoutMs,
  )

export const apiPut = <T>(
  path: string,
  body?: unknown,
  timeoutMs?: number,
): Promise<ApiResponse<T>> =>
  request<T>(
    path,
    { method: 'PUT', body: body != null ? JSON.stringify(body) : undefined },
    timeoutMs,
  )

export const apiDelete = <T>(path: string, timeoutMs?: number): Promise<ApiResponse<T>> =>
  request<T>(path, { method: 'DELETE' }, timeoutMs)
