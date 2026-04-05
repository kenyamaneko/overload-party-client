import type { HealthResponse, VersionResponse, PlayerResponse, SelectFactionResponse, BattleLimitResponse, Announcement, DailyTip, NewsArticle, NpcModelsResponse } from '@/types/api'
import type { CardDefinition, PlayerCardWithDef, Deck, DeckCard, DeckCreateRequest, DeckUpdateRequest } from '@/types/card'
import type { UserSettings, UpdateSettingsRequest } from '@/types/settings'
import type { EpisodeWithStatus } from '@/types/scenario'
import type { SpectateGameInfo } from '@/stores/spectateStore'
import { apiGet, apiPost, apiPut, apiDelete } from './client'

export const api = {
  // System
  health: () => apiGet<HealthResponse>('/health'),
  version: () => apiGet<VersionResponse>('/api/v1/version'),

  // Auth
  register: (username: string) => apiPost<PlayerResponse>('/api/v1/auth/register', { username }),
  login: () => apiPost<PlayerResponse>('/api/v1/auth/login'),

  // Player
  getPlayer: () => apiGet<PlayerResponse>('/api/v1/player'),
  getBattleLimit: () => apiGet<BattleLimitResponse>('/api/v1/player/battle-limit'),
  selectFaction: (faction: string) => apiPost<SelectFactionResponse>('/api/v1/player/select-faction', { faction }),
  setPlayerName: (name: string) => apiPut<PlayerResponse>('/api/v1/player/name', { name }),

  // Announcements, Tips & News
  getAnnouncements: () => apiGet<Announcement[]>('/api/v1/announcements'),
  getDailyTip: () => apiGet<DailyTip>('/api/v1/daily'),
  getCloudNews: () => apiGet<NewsArticle[]>('/api/v1/cloud-news'),

  // Settings
  getSettings: () => apiGet<UserSettings>('/api/v1/player/settings'),
  updateSettings: (req: UpdateSettingsRequest) => apiPut<UserSettings>('/api/v1/player/settings', req),

  // Cards
  getAllCards: () => apiGet<CardDefinition[]>('/api/v1/cards'),
  getOwnedCards: () => apiGet<PlayerCardWithDef[]>('/api/v1/player/cards'),

  // Decks
  getDecks: () => apiGet<Deck[]>('/api/v1/player/decks'),
  getDeck: (id: number) => apiGet<{ deck: Deck; cards: DeckCard[] }>(`/api/v1/player/decks/${id}`),
  createDeck: (req: DeckCreateRequest) => apiPost<Deck>('/api/v1/player/decks', req),
  updateDeck: (id: number, req: DeckUpdateRequest) => apiPut<Deck>(`/api/v1/player/decks/${id}`, req),
  deleteDeck: (id: number) => apiDelete<void>(`/api/v1/player/decks/${id}`),

  // NPC
  getNpcModels: () => apiGet<NpcModelsResponse>('/api/v1/npc/models'),

  // Shop
  getShopProducts: () => apiGet<{ products: import('@/types/shop').ProductResponse[] }>('/api/v1/shop/products'),

  // Spectate
  getSpectateGames: () => apiGet<SpectateGameInfo[]>('/api/v1/spectate/games'),

  // Scenarios
  getScenarios: () => apiGet<{ episodes: EpisodeWithStatus[] }>('/api/v1/scenarios'),
  getScenarioScript: (episodeId: string, lang: string) =>
    apiGet<{ episode_id: string; script: string }>(`/api/v1/scenarios/${episodeId}/script?lang=${lang}`),
  completeScenario: (episodeId: string) =>
    apiPost<{ message: string; episode_id: string }>(`/api/v1/scenarios/${episodeId}/complete`),

}
