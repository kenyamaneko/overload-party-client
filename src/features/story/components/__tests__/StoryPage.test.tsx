import '@/i18n'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { http, HttpResponse } from 'msw'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { server } from '@/test/mocks/server'
import { StoryPage } from '../StoryPage'
import type { KsCommand } from '../../types'

const SCRIPT_PATH = '*/api/v1/scenarios/episodes/:episodeId/script'
const COMPLETE_PATH = '*/api/v1/scenarios/episodes/:episodeId/complete'
const EPISODES_PATH = '*/api/v1/scenarios/episodes'

const SCENARIO_ID = 'TST-EP-0001'

vi.mock('../StoryPlayer', () => ({
  StoryPlayer: ({ commands, onComplete }: { commands: KsCommand[]; onComplete: () => void }) => (
    <div data-testid="story-player" data-command-count={commands.length}>
      <button onClick={onComplete}>finish</button>
    </div>
  ),
}))

function renderStoryPage() {
  return render(
    <MemoryRouter initialEntries={['/prev-screen', `/story/${SCENARIO_ID}`]} initialIndex={1}>
      <Routes>
        <Route path="/prev-screen" element={<div data-testid="prev-screen" />} />
        <Route path="/story/:scenarioId" element={<StoryPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ストーリー再生画面', () => {
  beforeEach(() => {
    server.use(http.get(EPISODES_PATH, () => HttpResponse.json({ episodes: [] })))
  })

  it('スクリプト取得に成功すると、解析済みコマンドが再生エンジンに渡される', async () => {
    server.use(http.get(SCRIPT_PATH, () => HttpResponse.json({ episode_id: SCENARIO_ID, script: ';comment\n*label\n#speaker' })))

    renderStoryPage()

    const player = await waitFor(() => screen.getByTestId('story-player'))
    expect(player.dataset.commandCount).toBe('2')
  })

  it('スクリプト取得に失敗すると、前の画面へ戻る', async () => {
    server.use(http.get(SCRIPT_PATH, () => new HttpResponse(null, { status: 404 })))

    renderStoryPage()

    await waitFor(() => expect(screen.getByTestId('prev-screen')).toBeInTheDocument())
    expect(screen.queryByTestId('story-player')).not.toBeInTheDocument()
  })

  it('再生完了すると、完了 API を呼び前の画面へ戻る', async () => {
    server.use(http.get(SCRIPT_PATH, () => HttpResponse.json({ episode_id: SCENARIO_ID, script: '#speaker' })))
    let completedEpisodeId: string | undefined
    server.use(http.post(COMPLETE_PATH, ({ params }) => {
      completedEpisodeId = params.episodeId as string
      return HttpResponse.json({ message: 'episode completed', episode_id: SCENARIO_ID })
    }))

    renderStoryPage()
    const player = await waitFor(() => screen.getByTestId('story-player'))
    player.querySelector('button')!.click()

    await waitFor(() => expect(screen.getByTestId('prev-screen')).toBeInTheDocument())
    await waitFor(() => expect(completedEpisodeId).toBe(SCENARIO_ID))
  })
})
