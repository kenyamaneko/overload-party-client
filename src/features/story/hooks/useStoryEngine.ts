import { useState, useCallback, useMemo, useEffect } from 'react'
import type {
  KsCommand,
  TextSegment,
  CharacterDef,
  CharacterDisplay,
  TransitionType,
  AdvanceMode,
} from '../types'
import { playBGM, stopBGM, playSE } from '@/lib/audio/audioManager'
import type { BGMTrack, SESound } from '@/lib/audio/audioManager'

export interface StoryEngineState {
  /** Current text segments being displayed */
  displaySegments: TextSegment[]
  /** Speaker name (null for narration) */
  speakerName: string | null
  /** Speaker color (null for narration) */
  speakerColor: string | null
  /** Background image path */
  activeBackground: string
  /** Characters currently on screen */
  activeCharacters: CharacterDisplay[]
  /** Character definitions (for sprite lookup) */
  characterDefs: Record<string, CharacterDef>
  /** Current character transition */
  characterTransition: TransitionType
  /** Current background transition */
  backgroundTransition: 'fade' | 'none'
  /** Whether waiting for choice (glink) */
  isChoicePhase: boolean
  /** Available choices */
  choices: Array<{ text: string; target: string; color?: string }>
  /** Whether story is complete */
  isComplete: boolean
  /** Text advance mode */
  advanceMode: AdvanceMode
  /** Advance to next page break */
  advance: () => void
  /** Select a choice */
  selectChoice: (index: number) => void
  /** Set advance mode */
  setAdvanceMode: (mode: AdvanceMode) => void
}

export function useStoryEngine(
  commands: KsCommand[],
  onComplete: () => void,
): StoryEngineState {
  const [pc, setPc] = useState(0)
  const [advanceMode, setAdvanceMode] = useState<AdvanceMode>('manual')

  // Mutable state rebuilt each render by executing commands from current pc
  const state = useMemo(() => {
    return executeFrom(commands, pc)
  }, [commands, pc])

  const labelMap = useMemo(() => {
    const map = new Map<string, number>()
    for (let i = 0; i < commands.length; i++) {
      const cmd = commands[i]
      if (cmd.type === 'label') {
        map.set(cmd.name, i)
      }
    }
    return map
  }, [commands])

  // Fire audio side effects when page changes (state reference changes with pc)
  useEffect(() => {
    for (const cmd of state.pendingAudio) {
      if (cmd.type === 'bgm') {
        playBGM(cmd.storage as BGMTrack)
      } else if (cmd.type === 'stopbgm') {
        stopBGM()
      } else if (cmd.type === 'se') {
        playSE(cmd.storage as SESound)
      }
    }
  }, [state])

  const advance = useCallback(() => {
    if (state.isComplete || state.isChoicePhase) return
    // Move pc to after the [p] or [l] that stopped us
    setPc(state.nextPc)
  }, [state])

  const selectChoice = useCallback(
    (index: number) => {
      if (!state.isChoicePhase) return
      const choice = state.choices[index]
      if (!choice) return
      const target = choice.target.replace(/^\*/, '')
      const labelPc = labelMap.get(target)
      if (labelPc != null) {
        setPc(labelPc + 1) // Jump past the label itself
      }
    },
    [state, labelMap],
  )

  return {
    displaySegments: state.displaySegments,
    speakerName: state.speakerName,
    speakerColor: state.speakerColor,
    activeBackground: state.activeBackground,
    activeCharacters: state.activeCharacters,
    characterDefs: state.characterDefs,
    characterTransition: state.characterTransition,
    backgroundTransition: state.backgroundTransition,
    isChoicePhase: state.isChoicePhase,
    choices: state.choices,
    isComplete: state.isComplete,
    advanceMode,
    advance,
    selectChoice,
    setAdvanceMode,
  }
}

type AudioCmd =
  | { type: 'bgm'; storage: string; loop: boolean }
  | { type: 'stopbgm' }
  | { type: 'se'; storage: string }

/** Internal snapshot produced by executing commands forward from a given pc */
interface ExecutionSnapshot {
  displaySegments: TextSegment[]
  speakerName: string | null
  speakerColor: string | null
  activeBackground: string
  activeCharacters: CharacterDisplay[]
  characterDefs: Record<string, CharacterDef>
  characterTransition: TransitionType
  backgroundTransition: 'fade' | 'none'
  isChoicePhase: boolean
  choices: Array<{ text: string; target: string; color?: string }>
  isComplete: boolean
  nextPc: number
  pendingAudio: AudioCmd[]
}

/**
 * Execute commands starting from `startPc` until hitting a blocking command
 * ([p], [l], [s]) or end of script.
 *
 * Builds up display state by processing non-blocking commands immediately
 * and stopping at the first blocking one.
 */
function executeFrom(commands: KsCommand[], startPc: number): ExecutionSnapshot {
  let textSegments: TextSegment[] = []
  let speaker: string | null = null
  let speakerColor: string | null = null
  let background = ''
  let bgTransition: 'fade' | 'none' = 'fade'
  let charTransition: TransitionType = 'none'
  const characters = new Map<string, CharacterDisplay>()
  const charDefs: Record<string, CharacterDef> = {}
  const glinkChoices: Array<{ text: string; target: string; color?: string }> = []
  const audioCmds: AudioCmd[] = []
  let isChoicePhase = false
  let pc = startPc

  // First, scan all chara_new from the beginning to collect character definitions
  for (const cmd of commands) {
    if (cmd.type === 'chara_new') {
      const sprites: Record<string, string> = { default: cmd.storage }
      if (cmd.faces) {
        for (const [key, val] of Object.entries(cmd.faces)) {
          sprites[key] = val
        }
      }
      charDefs[cmd.name] = {
        id: cmd.name,
        name: cmd.jname,
        color: cmd.color,
        sprites,
      }
    }
  }

  // Also scan backward from startPc to recover persistent state
  // (background, visible characters, speaker) from prior commands
  for (let i = 0; i < startPc; i++) {
    const cmd = commands[i]
    if (!cmd) continue
    switch (cmd.type) {
      case 'bg':
        background = cmd.storage
        if (cmd.transition) bgTransition = cmd.transition
        break
      case 'bg_transition':
        bgTransition = cmd.method
        break
      case 'chara_show': {
        const def = charDefs[cmd.name]
        if (def) {
          characters.set(cmd.name, {
            characterId: cmd.name,
            emotion: 'default',
            position: cmd.position ?? 'center',
          })
        }
        break
      }
      case 'chara_hide':
        characters.delete(cmd.name)
        break
      case 'chara_mod': {
        const existing = characters.get(cmd.name)
        if (existing) {
          characters.set(cmd.name, { ...existing, emotion: cmd.face })
        }
        break
      }
      case 'chara_move': {
        const existing2 = characters.get(cmd.name)
        if (existing2) {
          characters.set(cmd.name, { ...existing2, position: cmd.position })
        }
        break
      }
    }
  }

  // Execute from startPc forward
  while (pc < commands.length) {
    const cmd = commands[pc]
    if (!cmd) break

    switch (cmd.type) {
      case 'text':
        textSegments.push(cmd.ruby ? { text: cmd.text, ruby: cmd.ruby } : { text: cmd.text })
        pc++
        break

      case 'r':
        textSegments.push({ text: '\n' })
        pc++
        break

      case 'p':
        // Blocking — stop here. Next advance starts after this command.
        return snapshot({
          textSegments, speaker, speakerColor, background, bgTransition,
          charTransition, characters, charDefs, glinkChoices, audioCmds,
          isChoicePhase: false, isComplete: false, nextPc: pc + 1,
        })

      case 'l':
        // Blocking — wait for click, then continue (with newline)
        return snapshot({
          textSegments, speaker, speakerColor, background, bgTransition,
          charTransition, characters, charDefs, glinkChoices, audioCmds,
          isChoicePhase: false, isComplete: false, nextPc: pc + 1,
        })

      case 's':
        // Stop — typically waiting for glink choices
        return snapshot({
          textSegments, speaker, speakerColor, background, bgTransition,
          charTransition, characters, charDefs, glinkChoices, audioCmds,
          isChoicePhase: glinkChoices.length > 0, isComplete: false, nextPc: pc + 1,
        })

      case 'cm':
        textSegments = []
        speaker = null
        speakerColor = null
        pc++
        break

      case 'speaker': {
        speaker = cmd.name
        const def = charDefs[cmd.name ?? '']
        speakerColor = def?.color ?? null
        if (def) speaker = def.name
        pc++
        break
      }

      case 'label':
        // Labels are just markers — skip
        pc++
        break

      case 'jump': {
        // Find label and jump
        const target = cmd.target.replace(/^\*/, '')
        let found = false
        for (let i = 0; i < commands.length; i++) {
          const c = commands[i]
          if (c.type === 'label' && c.name === target) {
            pc = i + 1
            found = true
            break
          }
        }
        if (!found) pc++ // Label not found — skip
        break
      }

      case 'bg':
        background = cmd.storage
        if (cmd.transition) bgTransition = cmd.transition
        pc++
        break

      case 'bg_transition':
        bgTransition = cmd.method
        pc++
        break

      case 'chara_new':
        // Already processed in initial scan
        pc++
        break

      case 'chara_show': {
        const def = charDefs[cmd.name]
        if (def) {
          characters.set(cmd.name, {
            characterId: cmd.name,
            emotion: 'default',
            position: cmd.position ?? 'center',
          })
          if (cmd.transition) charTransition = cmd.transition
        }
        pc++
        break
      }

      case 'chara_hide':
        characters.delete(cmd.name)
        if (cmd.transition) charTransition = cmd.transition
        pc++
        break

      case 'chara_mod': {
        const existing = characters.get(cmd.name)
        if (existing) {
          characters.set(cmd.name, { ...existing, emotion: cmd.face })
        }
        pc++
        break
      }

      case 'chara_move': {
        const existing = characters.get(cmd.name)
        if (existing) {
          characters.set(cmd.name, { ...existing, position: cmd.position })
        }
        pc++
        break
      }

      case 'glink':
        glinkChoices.push({
          text: cmd.text,
          target: cmd.target,
          color: cmd.color,
        })
        pc++
        break

      case 'wait':
        // For now, skip waits (could be implemented with a timer later)
        pc++
        break

      case 'bgm':
        audioCmds.push({ type: 'bgm', storage: cmd.storage, loop: cmd.loop ?? true })
        pc++
        break
      case 'stopbgm':
        audioCmds.push({ type: 'stopbgm' })
        pc++
        break
      case 'se':
        audioCmds.push({ type: 'se', storage: cmd.storage })
        pc++
        break

      default:
        pc++
        break
    }
  }

  // Reached end of script
  return snapshot({
    textSegments, speaker, speakerColor, background, bgTransition,
    charTransition, characters, charDefs, glinkChoices,
    isChoicePhase: false, isComplete: true, nextPc: pc,
  })
}

function snapshot(s: {
  textSegments: TextSegment[]
  speaker: string | null
  speakerColor: string | null
  background: string
  bgTransition: 'fade' | 'none'
  charTransition: TransitionType
  characters: Map<string, CharacterDisplay>
  charDefs: Record<string, CharacterDef>
  glinkChoices: Array<{ text: string; target: string; color?: string }>
  audioCmds: AudioCmd[]
  isChoicePhase: boolean
  isComplete: boolean
  nextPc: number
}): ExecutionSnapshot {
  return {
    displaySegments: [...s.textSegments],
    speakerName: s.speaker,
    speakerColor: s.speakerColor,
    activeBackground: s.background,
    activeCharacters: Array.from(s.characters.values()),
    characterDefs: { ...s.charDefs },
    characterTransition: s.charTransition,
    backgroundTransition: s.bgTransition,
    isChoicePhase: s.isChoicePhase,
    choices: s.glinkChoices,
    isComplete: s.isComplete,
    nextPc: s.nextPc,
    pendingAudio: s.audioCmds,
  }
}
