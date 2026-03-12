/** Position of a character sprite on screen */
export type SpritePosition = 'left' | 'center' | 'right'

/** Transition type for character or background changes */
export type TransitionType = 'fade' | 'slide-left' | 'slide-right' | 'none'

/** Text advancement mode */
export type AdvanceMode = 'manual' | 'auto' | 'skip'

/** A text segment with optional ruby (furigana) annotation */
export interface TextSegment {
  text: string
  ruby?: string
}

/** A character visible on screen */
export interface CharacterDisplay {
  characterId: string
  emotion: string
  position: SpritePosition
}

/** Character definition with display name and sprite variations */
export interface CharacterDef {
  id: string
  name: string
  color: string
  sprites: Record<string, string>
}

// ─── KS Script Commands ───

export type KsCommand =
  | KsText
  | KsPageBreak
  | KsLineBreak
  | KsLineWait
  | KsStop
  | KsClearMessage
  | KsSpeaker
  | KsLabel
  | KsJump
  | KsBg
  | KsBgTransition
  | KsCharaNew
  | KsCharaShow
  | KsCharaHide
  | KsCharaMod
  | KsCharaMove
  | KsGlink
  | KsWait
  | KsBgm
  | KsStopBgm
  | KsSe

/** Plain text to display (with optional ruby annotation) */
export interface KsText {
  type: 'text'
  text: string
  ruby?: string
}

/** [p] — wait for click, then clear text */
export interface KsPageBreak {
  type: 'p'
}

/** [r] — line break (no wait) */
export interface KsLineBreak {
  type: 'r'
}

/** [l] — wait for click, then continue on next line */
export interface KsLineWait {
  type: 'l'
}

/** [s] — stop execution (wait for glink or other input) */
export interface KsStop {
  type: 's'
}

/** [cm] — clear message window */
export interface KsClearMessage {
  type: 'cm'
}

/** # speaker — set current speaker */
export interface KsSpeaker {
  type: 'speaker'
  name: string | null
}

/** *label — define a jump target */
export interface KsLabel {
  type: 'label'
  name: string
}

/** [jump target="*label"] — jump to a label */
export interface KsJump {
  type: 'jump'
  target: string
}

/** [bg storage="file" ] — change background */
export interface KsBg {
  type: 'bg'
  storage: string
  transition?: 'fade' | 'none'
  time?: number
}

/** [bg_transition] — set default background transition */
export interface KsBgTransition {
  type: 'bg_transition'
  method: 'fade' | 'none'
}

/** [chara_new] — define a character */
export interface KsCharaNew {
  type: 'chara_new'
  name: string
  jname: string
  color: string
  storage: string
  /** face variations: "happy=/path.webp,serious=/path.webp" */
  faces?: Record<string, string>
}

/** [chara_show] — show a character on screen */
export interface KsCharaShow {
  type: 'chara_show'
  name: string
  position?: SpritePosition
  transition?: TransitionType
}

/** [chara_hide] — hide a character */
export interface KsCharaHide {
  type: 'chara_hide'
  name: string
  transition?: TransitionType
}

/** [chara_mod] — change character expression */
export interface KsCharaMod {
  type: 'chara_mod'
  name: string
  face: string
}

/** [chara_move] — move character position */
export interface KsCharaMove {
  type: 'chara_move'
  name: string
  position: SpritePosition
}

/** [glink] — choice button */
export interface KsGlink {
  type: 'glink'
  text: string
  target: string
  color?: string
}

/** [wait time=N] — wait N milliseconds */
export interface KsWait {
  type: 'wait'
  time: number
}

/** [bgm storage="file"] — play background music */
export interface KsBgm {
  type: 'bgm'
  storage: string
  loop?: boolean
}

/** [stopbgm] — stop background music */
export interface KsStopBgm {
  type: 'stopbgm'
}

/** [se storage="file"] — play sound effect */
export interface KsSe {
  type: 'se'
  storage: string
}
