import type { PlayerResponse } from '@kenyamaneko/overload-party-api-account'

/** mockPlayerResponse は PlayerResponse のテスト用フィクスチャを生成する */
export function mockPlayerResponse(overrides: Partial<PlayerResponse> = {}): PlayerResponse {
  return {
    player_id: 'p-test-1',
    firebase_uid: 'f-test-1',
    name: 'TestPlayer',
    level: 1,
    exp: 0,
    is_premium: false,
    onboarding_status: 'not_started',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    level_exp_current: 0,
    level_exp_required: 300,
    ...overrides,
  }
}
