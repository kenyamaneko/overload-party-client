import type { HealthResponse, VersionResponse, SelectFactionResponse, NpcModelsResponse } from '@/types/api'
import type { PlayerResponse, BattleLimitResponse, ListFactionsResponse } from '@kenyamaneko/overload-party-api-account'
import type { AnnouncementListResponse } from '@kenyamaneko/overload-party-api-support'
import type { NewsListResponse, NewsDetail } from '@kenyamaneko/overload-party-api-news'
import type { CardWithOwnership, DeckCard, Product } from '@kenyamaneko/overload-party-api-card'
import type { PurchaseRequest, PurchaseResponse, SubscribeResponse } from '@kenyamaneko/overload-party-api-shop'
import type {
  EpisodesListResponse,
  ScenarioScriptResponse,
  ScenarioCompleteResponse,
  OnboardingScriptResponse,
  OnboardingCompleteResponse,
} from '@kenyamaneko/overload-party-api-scenario'
import type { PlayerCardWithDef, Deck, DeckCreateRequest, DeckUpdateRequest } from '@/types/card'
import type { UserSettings, UpdateSettingsRequest } from '@/types/settings'
import { apiGet, apiPost, apiPut, apiDelete } from './client'

/** api はゲートウェイ REST API のエンドポイント定義オブジェクトです */
export const api = {
  health: () => apiGet<HealthResponse>('/health'),
  version: () => apiGet<VersionResponse>('/api/v1/version'),

  register: () => apiPost<PlayerResponse>('/api/v1/auth/register'),
  login: () => apiPost<PlayerResponse>('/api/v1/auth/login'),

  getPlayer: () => apiGet<PlayerResponse>('/api/v1/account/me'),
  getBattleLimit: () => apiGet<BattleLimitResponse>('/api/v1/account/me/battle-limit'),
  getMyFactions: () => apiGet<ListFactionsResponse>('/api/v1/account/me/factions'),
  selectFaction: (faction: string) => apiPost<SelectFactionResponse>('/api/v1/account/me/factions/select', { faction }),
  setPlayerName: (name: string) => apiPut<PlayerResponse>('/api/v1/account/me/name', { name }),

  getOnboardingScript: (lang: string) => apiGet<OnboardingScriptResponse>(`/api/v1/scenarios/onboarding/script?lang=${lang}`),
  setOnboardingName: (name: string) => apiPut<void>('/api/v1/scenarios/onboarding/name', { name }),
  setOnboardingFaction: (initialFactionId: string) =>
    apiPost<void>('/api/v1/scenarios/onboarding/faction', { initial_faction_id: initialFactionId }),
  completeOnboarding: () => apiPost<OnboardingCompleteResponse>('/api/v1/scenarios/onboarding/complete'),

  getAnnouncements: () => apiGet<AnnouncementListResponse>('/api/v1/support/announcements?lang=ja'),
  getCloudNews: () => apiGet<NewsListResponse>('/api/v1/news?lang=ja'),
  getNewsDetail: (articleId: string, lang: string) => apiGet<NewsDetail>(`/api/v1/news/${articleId}?lang=${lang}`),

  getSettings: () => apiGet<UserSettings>('/api/v1/account/me/settings'),
  updateSettings: (req: UpdateSettingsRequest) => apiPut<UserSettings>('/api/v1/account/me/settings', req),

  getAllCards: () => apiGet<CardWithOwnership[]>('/api/v1/cards/cards/with-ownership'),
  getOwnedCards: () => apiGet<PlayerCardWithDef[]>('/api/v1/cards/cards'),
  getProducts: () => apiGet<Product[]>('/api/v1/cards/products'),

  getDecks: () => apiGet<Deck[]>('/api/v1/cards/decks'),
  getDeck: (id: number) => apiGet<{ deck: Deck; cards: DeckCard[] }>(`/api/v1/cards/decks/${id}`),
  createDeck: (req: DeckCreateRequest) => apiPost<Deck>('/api/v1/cards/decks', req),
  updateDeck: (id: number, req: DeckUpdateRequest) => apiPut<Deck>(`/api/v1/cards/decks/${id}`, req),
  deleteDeck: (id: number) => apiDelete<void>(`/api/v1/cards/decks/${id}`),

  getNpcModels: () => apiGet<NpcModelsResponse>('/api/v1/npc/models'),

  getShopProducts: () => apiGet<{ products: import('@/types/shop').ProductResponse[] }>('/api/v1/shop/products'),
  purchaseProduct: (req: PurchaseRequest) => apiPost<PurchaseResponse>('/api/v1/shop/purchase', req),
  subscribeProduct: (req: PurchaseRequest) => apiPost<SubscribeResponse>('/api/v1/shop/subscribe', req),

  getScenarios: () => apiGet<EpisodesListResponse>('/api/v1/scenarios/episodes'),
  getScenarioScript: (episodeId: string, lang: string) =>
    apiGet<ScenarioScriptResponse>(`/api/v1/scenarios/episodes/${episodeId}/script?lang=${lang}`),
  completeScenario: (episodeId: string) =>
    apiPost<ScenarioCompleteResponse>(`/api/v1/scenarios/episodes/${episodeId}/complete`),

}
