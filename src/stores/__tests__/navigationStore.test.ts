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

  it('初期状態は stage が 1 / playerName が空 / selectedFaction が null / isSubmitting が false', () => {
    const state = useNavigationStore.getState()
    expect(state.stage).toBe(1)
    expect(state.playerName).toBe('')
    expect(state.selectedFaction).toBeNull()
    expect(state.isSubmitting).toBe(false)
  })

  it('setStage で stage を 4 に設定できる', () => {
    useNavigationStore.getState().setStage(4)
    expect(useNavigationStore.getState().stage).toBe(4)
  })

  it('nextStage で stage が 2、3 と進む', () => {
    useNavigationStore.getState().nextStage()
    expect(useNavigationStore.getState().stage).toBe(2)
    useNavigationStore.getState().nextStage()
    expect(useNavigationStore.getState().stage).toBe(3)
  })

  it('stage が 5 のとき nextStage しても 5 のまま進まない', () => {
    useNavigationStore.getState().setStage(5)
    useNavigationStore.getState().nextStage()
    expect(useNavigationStore.getState().stage).toBe(5)
  })

  it('setPlayerName で playerName を設定できる', () => {
    useNavigationStore.getState().setPlayerName('TestPlayer')
    expect(useNavigationStore.getState().playerName).toBe('TestPlayer')
  })

  it('setFaction で selectedFaction を Tenki に設定できる', () => {
    useNavigationStore.getState().setFaction('Tenki')
    expect(useNavigationStore.getState().selectedFaction).toBe('Tenki')
  })

  it('setSubmitting で isSubmitting を更新できる', () => {
    useNavigationStore.getState().setSubmitting(true)
    expect(useNavigationStore.getState().isSubmitting).toBe(true)
  })

  it('reset で全状態を初期値に戻す', () => {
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
