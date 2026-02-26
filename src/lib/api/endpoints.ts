import type { HealthResponse, VersionResponse, PlayerProfile, PlayerInfo, AnnouncementItem, DailyTip } from '@/types/api'
import type { CardDefinition, OwnedCard, Deck, DeckCreateRequest, DeckUpdateRequest } from '@/types/card'
import type { ClientGameState } from '@/types/game'
import type { FactionId } from '@/generated/constants'
import { apiGet, apiPost, apiPut, apiDelete } from './client'
import { useAuthStore } from '@/stores/authStore'

export interface NpcBattleStartRequest {
  deckId: number
  npcFaction: FactionId
}

export interface NpcBattleStartResponse {
  gameId: string
  player1Id: string
  player2Id: string
  status: string
}

export interface NpcSelectRequest {
  frontendCardNo: number
  backendCardNo: number
}

export interface NpcActionRequest {
  actionType: string
  data: Record<string, unknown>
}

function getUid(): string {
  const uid = useAuthStore.getState().uid
  if (!uid) throw new Error('Not authenticated')
  return uid
}

export const api = {
  // System
  health: () => apiGet<HealthResponse>('/api/v1/health'),
  version: () => apiGet<VersionResponse>('/api/v1/version'),

  // Auth
  register: () => apiPost<PlayerProfile>('/api/v1/auth/register'),
  login: () => apiPost<PlayerProfile>('/api/v1/auth/login'),

  // Player
  getProfile: () => apiGet<PlayerProfile>(`/api/v1/players/${getUid()}`),
  getPlayerInfo: () => apiGet<PlayerInfo>(`/api/v1/players/${getUid()}`),
  getBattleLimit: () => apiGet<{ daily_count: number; daily_limit: number }>(`/api/v1/players/${getUid()}/battle-limit`),
  selectFaction: (faction: string) => apiPost<PlayerProfile>(`/api/v1/players/${getUid()}/select-faction`, { faction }),
  setPlayerName: (name: string) => apiPut<PlayerProfile>(`/api/v1/players/${getUid()}/name`, { name }),
  selectMotivation: (motivation: string) => apiPost<PlayerProfile>(`/api/v1/players/${getUid()}/select-motivation`, { motivation }),

  // Announcements & Tips (not yet implemented on server — will return errors, stores fall back to mock)
  getAnnouncements: () => apiGet<AnnouncementItem[]>('/api/v1/announcements'),
  getDailyTip: () => apiGet<DailyTip>('/api/v1/tips/daily'),

  // Cards
  getAllCards: () => apiGet<CardDefinition[]>('/api/v1/cards'),
  getOwnedCards: () => apiGet<OwnedCard[]>(`/api/v1/players/${getUid()}/cards`),

  // Decks
  getDecks: () => apiGet<Deck[]>(`/api/v1/players/${getUid()}/decks`),
  getDeck: (id: number) => apiGet<Deck>(`/api/v1/players/${getUid()}/decks/${id}`),
  createDeck: (req: DeckCreateRequest) => apiPost<Deck>(`/api/v1/players/${getUid()}/decks`, req),
  updateDeck: (id: number, req: DeckUpdateRequest) => apiPut<Deck>(`/api/v1/players/${getUid()}/decks/${id}`, req),
  deleteDeck: (id: number) => apiDelete<{ success: boolean }>(`/api/v1/players/${getUid()}/decks/${id}`),

  // NPC Battle
  npcBattleStart: (req: NpcBattleStartRequest) =>
    apiPost<NpcBattleStartResponse>('/api/v1/npc/battle/start', req),
  npcBattleSelect: (gameId: string, req: NpcSelectRequest) =>
    apiPost<ClientGameState>(`/api/v1/npc/battle/${gameId}/select`, req),
  npcBattleAction: (gameId: string, req: NpcActionRequest) =>
    apiPost<ClientGameState>(`/api/v1/npc/battle/${gameId}/action`, req),
  npcBattleState: (gameId: string) =>
    apiGet<ClientGameState>(`/api/v1/npc/battle/${gameId}/state`),
}
