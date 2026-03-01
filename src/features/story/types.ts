/** Position of a character sprite on screen */
export type SpritePosition = 'left' | 'center' | 'right'

/** Transition type for character or background changes */
export type TransitionType = 'fade' | 'slide-left' | 'slide-right' | 'none'

/** A character visible on screen during a step */
export interface CharacterDisplay {
  characterId: string
  emotion: string
  position: SpritePosition
}

/** A dialogue step — a character speaks */
export interface DialogueStep {
  type: 'dialogue'
  speakerId: string
  textKey: string
  background?: string
  characters?: CharacterDisplay[]
  characterTransition?: TransitionType
  backgroundTransition?: 'fade' | 'none'
}

/** A narration step — no speaker, just narrative text */
export interface NarrationStep {
  type: 'narration'
  textKey: string
  background?: string
  backgroundTransition?: 'fade' | 'none'
  characters?: CharacterDisplay[]
}

/** An inline choice option */
export interface ChoiceOption {
  labelKey: string
  responseKey: string
  responseSpeakerId?: string
}

/** A choice step — shows prompt, then user picks an option that shows one response line */
export interface ChoiceStep {
  type: 'choice'
  speakerId?: string
  textKey: string
  choices: ChoiceOption[]
  characters?: CharacterDisplay[]
}

/** Discriminated union of all step types */
export type StoryStep = DialogueStep | NarrationStep | ChoiceStep

/** Character definition with name and sprite variations */
export interface CharacterDef {
  id: string
  nameKey: string
  color: string
  sprites: Record<string, string>
}

/** A complete scenario containing characters and a linear sequence of steps */
export interface ScenarioData {
  id: string
  titleKey: string
  characters: Record<string, CharacterDef>
  defaultBackground: string
  steps: StoryStep[]
}

/** Text advancement mode */
export type AdvanceMode = 'manual' | 'auto' | 'skip'
