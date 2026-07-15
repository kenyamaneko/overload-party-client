import { describe, it, expect, beforeEach } from 'vitest'
import { useNavigationStore } from '@/stores/navigationStore'

describe('画面遷移ストア', () => {
  beforeEach(() => {
    useNavigationStore.setState({
      stage: 1,
      playerName: '',
      selectedFaction: null,
      isSubmitting: false,
    })
  })

  it('初期状態はステージ 1・プレイヤー名が空・陣営未選択・送信中でない', () => {
    const state = useNavigationStore.getState()
    expect(state.stage).toBe(1)
    expect(state.playerName).toBe('')
    expect(state.selectedFaction).toBeNull()
    expect(state.isSubmitting).toBe(false)
  })

  it('ステージを指定した番号に設定できる', () => {
    useNavigationStore.getState().setStage(4)
    expect(useNavigationStore.getState().stage).toBe(4)
  })

  it('ステージ 1 から進めるたびに 2、3 と上がる', () => {
    useNavigationStore.getState().nextStage()
    expect(useNavigationStore.getState().stage).toBe(2)
    useNavigationStore.getState().nextStage()
    expect(useNavigationStore.getState().stage).toBe(3)
  })

  it('ステージが 5 のとき、進めても 5 のまま上がらない', () => {
    useNavigationStore.getState().setStage(5)
    useNavigationStore.getState().nextStage()
    expect(useNavigationStore.getState().stage).toBe(5)
  })

  it('プレイヤー名を設定できる', () => {
    useNavigationStore.getState().setPlayerName('TestPlayer')
    expect(useNavigationStore.getState().playerName).toBe('TestPlayer')
  })

  it('陣営を選択できる', () => {
    useNavigationStore.getState().setFaction('Tenki')
    expect(useNavigationStore.getState().selectedFaction).toBe('Tenki')
  })

  it('送信中の状態を更新できる', () => {
    useNavigationStore.getState().setSubmitting(true)
    expect(useNavigationStore.getState().isSubmitting).toBe(true)
  })

  it('リセットすると全状態が初期値に戻る', () => {
    useNavigationStore.getState().setStage(5)
    useNavigationStore.getState().setPlayerName('Player')
    useNavigationStore.getState().setFaction('SHE')

    useNavigationStore.getState().reset()

    const state = useNavigationStore.getState()
    expect(state.stage).toBe(1)
    expect(state.playerName).toBe('')
    expect(state.selectedFaction).toBeNull()
  })
})
