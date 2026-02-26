import { describe, it, expect, beforeEach } from 'vitest'
import { useNavigationStore } from '@/stores/navigationStore'

describe('navigationStore', () => {
  beforeEach(() => {
    useNavigationStore.setState({
      stage: 1,
      playerName: '',
      selectedFaction: null,
      selectedMotivation: null,
      isSubmitting: false,
    })
  })

  it('should have correct initial state', () => {
    const state = useNavigationStore.getState()
    expect(state.stage).toBe(1)
    expect(state.playerName).toBe('')
    expect(state.selectedFaction).toBeNull()
    expect(state.selectedMotivation).toBeNull()
    expect(state.isSubmitting).toBe(false)
  })

  it('should set stage', () => {
    useNavigationStore.getState().setStage(4)
    expect(useNavigationStore.getState().stage).toBe(4)
  })

  it('should advance stage with nextStage', () => {
    useNavigationStore.getState().nextStage()
    expect(useNavigationStore.getState().stage).toBe(2)
    useNavigationStore.getState().nextStage()
    expect(useNavigationStore.getState().stage).toBe(3)
  })

  it('should not advance past stage 6', () => {
    useNavigationStore.getState().setStage(6)
    useNavigationStore.getState().nextStage()
    expect(useNavigationStore.getState().stage).toBe(6)
  })

  it('should set player name', () => {
    useNavigationStore.getState().setPlayerName('TestPlayer')
    expect(useNavigationStore.getState().playerName).toBe('TestPlayer')
  })

  it('should set faction', () => {
    useNavigationStore.getState().setFaction('aozora')
    expect(useNavigationStore.getState().selectedFaction).toBe('aozora')
  })

  it('should set motivation', () => {
    useNavigationStore.getState().setMotivation('fun')
    expect(useNavigationStore.getState().selectedMotivation).toBe('fun')
  })

  it('should reset all state', () => {
    useNavigationStore.getState().setStage(5)
    useNavigationStore.getState().setPlayerName('Player')
    useNavigationStore.getState().setFaction('sws')
    useNavigationStore.getState().setMotivation('learn')

    useNavigationStore.getState().reset()

    const state = useNavigationStore.getState()
    expect(state.stage).toBe(1)
    expect(state.playerName).toBe('')
    expect(state.selectedFaction).toBeNull()
    expect(state.selectedMotivation).toBeNull()
  })
})
