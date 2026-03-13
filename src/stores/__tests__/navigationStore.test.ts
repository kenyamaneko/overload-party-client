import { describe, it, expect, beforeEach } from 'vitest'
import { useNavigationStore } from '@/stores/navigationStore'

describe('navigationStore', () => {
  beforeEach(() => {
    useNavigationStore.setState({
      stage: 1,
      playerName: '',
      selectedFaction: null,
      isSubmitting: false,
    })
  })

  it('should have correct initial state', () => {
    const state = useNavigationStore.getState()
    expect(state.stage).toBe(1)
    expect(state.playerName).toBe('')
    expect(state.selectedFaction).toBeNull()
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

  it('should not advance past stage 5', () => {
    useNavigationStore.getState().setStage(5)
    useNavigationStore.getState().nextStage()
    expect(useNavigationStore.getState().stage).toBe(5)
  })

  it('should set player name', () => {
    useNavigationStore.getState().setPlayerName('TestPlayer')
    expect(useNavigationStore.getState().playerName).toBe('TestPlayer')
  })

  it('should set faction', () => {
    useNavigationStore.getState().setFaction('Tenki')
    expect(useNavigationStore.getState().selectedFaction).toBe('Tenki')
  })

  it('should set submitting', () => {
    useNavigationStore.getState().setSubmitting(true)
    expect(useNavigationStore.getState().isSubmitting).toBe(true)
  })

  it('should reset all state', () => {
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
