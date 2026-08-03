import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { AnnouncementsOverlay } from '../AnnouncementsOverlay'
import { ErrorDialog } from '@/components/ErrorDialog'
import { usePlayerStore } from '@/stores/playerStore'
import { useErrorDialogStore } from '@/stores/errorDialogStore'

// 翻訳の文言変更でテストが壊れないよう、react-i18next はキーをそのまま返す
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

vi.mock('framer-motion', () => ({
  AnimatePresence: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
  motion: {
    div: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial: _initial, animate: _animate, exit: _exit, transition: _transition, whileTap: _whileTap, ...rest } = props
      return <div {...(rest as React.HTMLAttributes<HTMLDivElement>)}>{children}</div>
    },
    button: ({ children, ...props }: React.PropsWithChildren<Record<string, unknown>>) => {
      const { initial: _initial, animate: _animate, exit: _exit, transition: _transition, whileTap: _whileTap, ...rest } = props
      return <button {...(rest as React.ButtonHTMLAttributes<HTMLButtonElement>)}>{children}</button>
    },
  },
}))

const ANNOUNCEMENTS_PATH = '*/api/v1/support/announcements'

function renderOverlay() {
  return render(
    <>
      <AnnouncementsOverlay isOpen onClose={() => {}} />
      <ErrorDialog />
    </>,
  )
}

describe('ホーム画面のお知らせ一覧', () => {
  beforeEach(() => {
    usePlayerStore.setState({ announcements: [] })
    useErrorDialogStore.getState().clearError()
  })

  it('お知らせの取得に成功すると、サーバーが返したお知らせが一覧に並ぶ', async () => {
    server.use(
      http.get(ANNOUNCEMENTS_PATH, () =>
        HttpResponse.json({
          announcements: [
            {
              announcement_id: 901,
              type: 'info',
              title: 'テスト用のお知らせ',
              published_at: '2026-01-01T00:00:00Z',
            },
          ],
        }),
      ),
    )
    renderOverlay()

    await act(async () => {
      await usePlayerStore.getState().fetchAnnouncements()
    })

    expect(screen.getByText('テスト用のお知らせ')).toBeInTheDocument()
    expect(screen.queryByText('お知らせはありません')).toBeNull()
  })

  it('お知らせの取得に失敗すると、一覧は空のままで読み込み失敗が通知される', async () => {
    server.use(http.get(ANNOUNCEMENTS_PATH, () => new HttpResponse(null, { status: 500 })))
    renderOverlay()

    await act(async () => {
      await usePlayerStore.getState().fetchAnnouncements()
    })

    expect(screen.getByText('お知らせはありません')).toBeInTheDocument()
    expect(screen.getByText('common:loadFailedDetail')).toBeInTheDocument()
  })

  it('取得に成功した後で再取得に失敗しても、直前に表示していたお知らせは消えない', async () => {
    server.use(
      http.get(ANNOUNCEMENTS_PATH, () =>
        HttpResponse.json({
          announcements: [
            {
              announcement_id: 902,
              type: 'event',
              title: '先に取得できたお知らせ',
              published_at: '2026-01-02T00:00:00Z',
            },
          ],
        }),
      ),
    )
    renderOverlay()

    await act(async () => {
      await usePlayerStore.getState().fetchAnnouncements()
    })

    server.use(http.get(ANNOUNCEMENTS_PATH, () => new HttpResponse(null, { status: 500 })))

    await act(async () => {
      await usePlayerStore.getState().fetchAnnouncements()
    })

    expect(screen.getByText('先に取得できたお知らせ')).toBeInTheDocument()
    expect(screen.getByText('common:loadFailedDetail')).toBeInTheDocument()
  })
})
