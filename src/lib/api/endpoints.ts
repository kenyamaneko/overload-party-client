import type { HealthResponse, VersionResponse, Player, SelectFactionResponse, BattleLimitResponse, AnnouncementItem, DailyTip, CloudNewsItem } from '@/types/api'
import type { CardDefinition, OwnedCard, Deck, DeckCard, DeckCreateRequest, DeckUpdateRequest } from '@/types/card'
import type { ClientGameState } from '@/types/game'
import type { FactionId } from '@/generated/constants'
import { apiGet, apiPost, apiPut, apiDelete } from './client'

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

export const api = {
  // System
  health: () => apiGet<HealthResponse>('/health'),
  version: () => apiGet<VersionResponse>('/api/v1/version'),

  // Auth
  register: (username: string) => apiPost<Player>('/api/v1/auth/register', { username }),
  login: () => apiPost<Player>('/api/v1/auth/login'),

  // Player
  getPlayer: () => apiGet<Player>('/api/v1/player'),
  getBattleLimit: () => apiGet<BattleLimitResponse>('/api/v1/player/battle-limit'),
  selectFaction: (faction: string) => apiPost<SelectFactionResponse>('/api/v1/player/select-faction', { faction }),
  setPlayerName: (name: string) => apiPut<Player>('/api/v1/player/name', { name }),

  // Announcements, Tips & News
  getAnnouncements: () => apiGet<AnnouncementItem[]>('/api/v1/announcements'),
  getDailyTip: () => apiGet<DailyTip>('/api/v1/daily'),
  getCloudNews: () => apiGet<CloudNewsItem[]>('/api/v1/cloud-news'),

  // Cards
  getAllCards: () => apiGet<CardDefinition[]>('/api/v1/cards'),
  getOwnedCards: () => apiGet<OwnedCard[]>('/api/v1/player/cards'),

  // Decks
  getDecks: () => apiGet<Deck[]>('/api/v1/player/decks'),
  getDeck: (id: number) => apiGet<{ deck: Deck; cards: DeckCard[] }>(`/api/v1/player/decks/${id}`),
  createDeck: (req: DeckCreateRequest) => apiPost<Deck>('/api/v1/player/decks', req),
  updateDeck: (id: number, req: DeckUpdateRequest) => apiPut<Deck>(`/api/v1/player/decks/${id}`, req),
  deleteDeck: (id: number) => apiDelete<void>(`/api/v1/player/decks/${id}`),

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
