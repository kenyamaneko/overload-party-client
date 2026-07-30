import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { useAuthStore } from '@/stores/authStore'
import { useAppStore } from '@/stores/appStore'
import { useNavigationStore } from '@/stores/navigationStore'
import { mockPlayerResponse } from '@/test/fixtures/player'
import App from '@/App'

vi.mock('@/hooks/useGameSize', () => ({
  useGameSize: () => ({ width: 360, height: 780, ref: () => {} }),
}))

vi.mock('@/lib/audio/audioManager', () => ({
  playBGM: vi.fn(),
  stopBGM: vi.fn(),
  playSE: vi.fn(),
  preloadSE: vi.fn(),
  setBGMVolume: vi.fn(),
  setMuted: vi.fn(),
}))

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
  Trans: ({ i18nKey }: { i18nKey: string }) => <>{i18nKey}</>,
}))

// framer-motion の motion.* は多数のタグ (div/button/form/p/span 等) が各画面で
// 使われるため、個別列挙の代わりに Proxy でアニメーション用 props を除いた素の
// DOM 要素に委譲する。AnimatePresence は即座に子要素を描画し、mode="wait" の
// exit 待ちに依存しないステージ切り替えの検証を可能にする。
vi.mock('framer-motion', () => {
  const ANIMATION_PROPS = ['initial', 'animate', 'exit', 'transition', 'whileTap', 'whileHover']
  // タグごとにコンポーネント参照をキャッシュする。get トラップの度に新しい関数を
  // 返すと、再レンダーのたびに React が別コンポーネント型とみなして DOM ごと
  // アンマウント/リマウントしてしまい、要素参照を跨いだ連続クリックが壊れる。
  const componentCache = new Map<string, React.ComponentType<Record<string, unknown>>>()
  const motionProxy = new Proxy(
    {},
    {
      get: (_target, tag: string) => {
        const cached = componentCache.get(tag)
        if (cached) return cached
        // JSX は小文字タグ名をホスト要素の文字列リテラルとして扱うため、
        // 動的なタグ名を渡すには大文字始まりのローカル変数に束縛する必要がある。
        const Tag = tag as unknown as React.ElementType
        const component = ({ children, ...props }: Record<string, unknown>) => {
          const rest = { ...props }
          for (const key of ANIMATION_PROPS) delete rest[key]
          return <Tag {...rest}>{children as React.ReactNode}</Tag>
        }
        componentCache.set(tag, component)
        return component
      },
    },
  )
  return {
    motion: motionProxy,
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
  }
})

const MANIFEST_PATH = '*/manifest.json'
const SETTINGS_PATH = '*/api/v1/account/me/settings'
const PLAYER_PATH = '*/api/v1/account/me'
const ONBOARDING_NAME_PATH = '*/api/v1/scenarios/onboarding/name'
const ONBOARDING_FACTION_PATH = '*/api/v1/scenarios/onboarding/faction'
const ONBOARDING_COMPLETE_PATH = '*/api/v1/scenarios/onboarding/complete'
const BATTLE_LIMIT_PATH = '*/api/v1/account/me/battle-limit'
const ANNOUNCEMENTS_PATH = '*/api/v1/support/announcements'
const NEWS_PATH = '*/api/v1/news'
const CARDS_WITH_OWNERSHIP_PATH = '*/api/v1/cards/cards/with-ownership'
const OWNED_CARDS_PATH = '*/api/v1/cards/cards'
const DECKS_PATH = '*/api/v1/cards/decks'

describe('オンボーディング導線', () => {
  beforeEach(() => {
    localStorage.clear()
    useAuthStore.setState({ uid: null, idToken: null, displayName: null, isLoading: false })
    useAppStore.setState({ screen: 'title', hasCompletedOnboarding: false })
    useNavigationStore.getState().reset()

    server.use(
      http.get(MANIFEST_PATH, () => HttpResponse.json({ version: '1', assets: {} })),
      http.get(SETTINGS_PATH, () => HttpResponse.json({
        player_id: 'p-test-1', language: 'ja', bgm_volume: 50, se_volume: 50,
        push_enabled: true, updated_at: '2026-01-01T00:00:00Z',
      })),
      http.get(PLAYER_PATH, () => HttpResponse.json(mockPlayerResponse({ onboarding_status: 'not_started' }))),
      http.put(ONBOARDING_NAME_PATH, () => HttpResponse.json(null)),
      http.post(ONBOARDING_FACTION_PATH, () => HttpResponse.json(null)),
      http.post(ONBOARDING_COMPLETE_PATH, () => HttpResponse.json({ message: 'onboarded', player_id: 'p-test-1' })),
      http.get(BATTLE_LIMIT_PATH, () => HttpResponse.json({ daily_battle_count: 0, daily_battle_limit: 3, can_battle: true })),
      http.get(ANNOUNCEMENTS_PATH, () => HttpResponse.json({ announcements: [] })),
      http.get(NEWS_PATH, () => HttpResponse.json({ articles: [] })),
      http.get(CARDS_WITH_OWNERSHIP_PATH, () => HttpResponse.json([])),
      http.get(OWNED_CARDS_PATH, () => HttpResponse.json([])),
      http.get(DECKS_PATH, () => HttpResponse.json([])),
    )
  })

  async function tapTitle(user: UserEvent) {
    render(<App />)
    await screen.findByTestId('title-ready')
    await user.click(screen.getByTestId('title-tap'))
    await screen.findByTestId('dev-login')
  }

  async function loginAsNewPlayer(user: UserEvent, name = 'TestPlayer') {
    await tapTitle(user)
    await user.type(screen.getByLabelText('devLogin.displayName'), name)
    await user.click(screen.getByRole('button', { name: 'devLogin.login' }))
    await screen.findByText('intro.characterName')
  }

  async function completeIntro(user: UserEvent) {
    await loginAsNewPlayer(user)
    const heading = screen.getByText('intro.characterName')
    await user.click(heading)
    await screen.findByText('intro.tapToContinue')
    await user.click(heading)
    await screen.findByLabelText('nameInput.label')
  }

  async function submitName(user: UserEvent, name = 'MyHero') {
    await completeIntro(user)
    await user.type(screen.getByLabelText('nameInput.label'), name)
    await user.click(screen.getByRole('button', { name: 'nameInput.submit' }))
    await screen.findByText(name)
    return name
  }

  async function confirmName(user: UserEvent) {
    const name = await submitName(user)
    await user.click(screen.getByRole('button', { name: 'common:confirm' }))
    await screen.findByText('factionSelect.instruction')
    return name
  }

  async function selectFactionAndConfirm(user: UserEvent) {
    await confirmName(user)
    await user.click(screen.getByRole('button', { name: /^SHE/ }))
    const modal = screen.getByText('factionSelect.confirmMessage').closest('div')!
    await user.click(within(modal.parentElement as HTMLElement).getByRole('button', { name: 'common:confirm' }))
    await screen.findByRole('button', { name: 'opMovie.startAdventure' })
  }

  async function startAdventure(user: UserEvent) {
    await selectFactionAndConfirm(user)
    await user.click(screen.getByRole('button', { name: 'opMovie.startAdventure' }))
    await screen.findByTestId('home-screen')
  }

  it('タイトル画面で未認証のままタップすると、開発ログインフォームが表示される', async () => {
    const user = userEvent.setup()
    await tapTitle(user)

    expect(screen.getByTestId('dev-login')).toBeInTheDocument()
  })

  it('開発ログインフォームに表示名を入力して送信すると、オンボーディング未着手のプレイヤーはストーリー画面のイントロステージに遷移する', async () => {
    const user = userEvent.setup()
    await loginAsNewPlayer(user)

    expect(screen.getByText('intro.characterName')).toBeInTheDocument()
  })

  it('イントロステージを最後まで進めると、名前入力ステージが表示される', async () => {
    const user = userEvent.setup()
    await completeIntro(user)

    expect(screen.getByLabelText('nameInput.label')).toBeInTheDocument()
  })

  it('名前を入力して送信すると、名前確認ステージにその名前が表示される', async () => {
    const user = userEvent.setup()
    const name = await submitName(user)

    expect(screen.getByText(name)).toBeInTheDocument()
  })

  it('名前確認を確定すると、陣営選択ステージが表示される', async () => {
    const user = userEvent.setup()
    await confirmName(user)

    expect(screen.getByText('factionSelect.instruction')).toBeInTheDocument()
  })

  it('陣営を選択して確認モーダルで確定すると、オープニングムービーステージが表示される', async () => {
    const user = userEvent.setup()
    await selectFactionAndConfirm(user)

    expect(screen.getByRole('button', { name: 'opMovie.startAdventure' })).toBeInTheDocument()
  })

  it('オープニングムービーで開始すると、オンボーディングが完了しホーム画面に遷移する', async () => {
    const user = userEvent.setup()
    await startAdventure(user)

    expect(screen.getByTestId('home-screen')).toBeInTheDocument()
  })

  it('名前確認で account 側の業務バリデーション違反 (400) を受けたとき、名前入力ステージに戻る', async () => {
    server.use(http.put(ONBOARDING_NAME_PATH, () => new HttpResponse(null, { status: 400 })))
    const user = userEvent.setup()
    await submitName(user)

    await user.click(screen.getByRole('button', { name: 'common:confirm' }))

    expect(await screen.findByLabelText('nameInput.label')).toBeInTheDocument()
  })
})
