import { useState, useCallback, useMemo, useEffect } from 'react'
import type {
  KsCommand,
  TextSegment,
  CharacterDef,
  CharacterDisplay,
  TransitionType,
  AdvanceMode,
} from '../types'
import { assertNever } from '@/lib/assertNever'
import { playBGM, stopBGM, playSE } from '@/lib/audio/audioManager'
import type { BGMTrack, SESound } from '@/lib/audio/audioManager'

/** StoryEngineState はストーリーエンジンの状態型です */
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

/** useStoryEngine はストーリースクリプトの解析と再生を管理するフックです */
export function useStoryEngine(
  commands: KsCommand[],
  _onComplete: () => void,
): StoryEngineState {
  const [pc, setPc] = useState(0)
  const [advanceMode, setAdvanceMode] = useState<AdvanceMode>('manual')

  // 現在の pc からコマンドを実行してレンダーごとに再構築されるミュータブルステート
  const state = useMemo(() => {
    return executeFrom(commands, pc)
  }, [commands, pc])

  const labelMap = useMemo(() => {
    const map = new Map<string, number>()
    for (let i = 0; i < commands.length; i++) {
      const cmd = commands[i]!
      if (cmd.type === 'label') {
        map.set(cmd.name, i)
      }
    }
    return map
  }, [commands])

  // ページ変更時にオーディオの副作用を発火（ステート参照が pc で変化）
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
    // 停止した [p] または [l] の次に pc を移動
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
  let pc = startPc

  // まず先頭から chara_new を全スキャンしてキャラクター定義を収集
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

  // startPc から後方にもスキャンして永続状態を復元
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

  // startPc から前方に実行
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
        // ブロッキング — ここで停止。次の advance はこのコマンドの後から開始
        return buildSnapshot({
          textSegments, speaker, speakerColor, background, bgTransition,
          charTransition, characters, charDefs, glinkChoices, audioCmds,
          isChoicePhase: false, isComplete: false, nextPc: pc + 1,
        })

      case 'l':
        // ブロッキング — クリック待ち、その後続行（改行付き）
        return buildSnapshot({
          textSegments, speaker, speakerColor, background, bgTransition,
          charTransition, characters, charDefs, glinkChoices, audioCmds,
          isChoicePhase: false, isComplete: false, nextPc: pc + 1,
        })

      case 's':
        // 停止 — 通常は glink 選択肢の待機中
        return buildSnapshot({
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
        // ラベルはマーカーのみ — スキップ
        pc++
        break

      case 'jump': {
        // ラベルを検索してジャンプ
        const target = cmd.target.replace(/^\*/, '')
        let found = false
        for (let i = 0; i < commands.length; i++) {
          const c = commands[i]!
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
        // 初回スキャンで処理済み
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
        // 暫定的に wait をスキップ（将来タイマーで実装可能）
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
        assertNever(cmd, 'ks command')
    }
  }

  // スクリプトの終端に到達
  return buildSnapshot({
    textSegments, speaker, speakerColor, background, bgTransition,
    charTransition, characters, charDefs, glinkChoices, audioCmds,
    isChoicePhase: false, isComplete: true, nextPc: pc,
  })
}

function buildSnapshot(s: {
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
