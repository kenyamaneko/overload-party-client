import type { ScenarioData } from '../types'

export const intro: ScenarioData = {
  id: 'intro',
  titleKey: 'intro.title',
  defaultBackground: '/assets/story/bg-digital-world.webp',
  characters: {
    kafka: {
      id: 'kafka',
      nameKey: 'characters.kafka',
      color: '#a3d6ff',
      sprites: {
        normal: '/assets/story/kafka-normal.webp',
        happy: '/assets/story/kafka-happy.webp',
        serious: '/assets/story/kafka-serious.webp',
      },
    },
  },
  steps: [
    {
      type: 'narration',
      textKey: 'intro.narration1',
      backgroundTransition: 'fade',
    },
    {
      type: 'dialogue',
      speakerId: 'kafka',
      textKey: 'intro.step1',
      characters: [{ characterId: 'kafka', emotion: 'normal', position: 'center' }],
      characterTransition: 'fade',
    },
    {
      type: 'dialogue',
      speakerId: 'kafka',
      textKey: 'intro.step2',
      characters: [{ characterId: 'kafka', emotion: 'serious', position: 'center' }],
    },
    {
      type: 'dialogue',
      speakerId: 'kafka',
      textKey: 'intro.step3',
      characters: [{ characterId: 'kafka', emotion: 'serious', position: 'center' }],
    },
    {
      type: 'choice',
      speakerId: 'kafka',
      textKey: 'intro.choice1.prompt',
      characters: [{ characterId: 'kafka', emotion: 'normal', position: 'center' }],
      choices: [
        {
          labelKey: 'intro.choice1.optionA',
          responseKey: 'intro.choice1.responseA',
        },
        {
          labelKey: 'intro.choice1.optionB',
          responseKey: 'intro.choice1.responseB',
        },
      ],
    },
    {
      type: 'dialogue',
      speakerId: 'kafka',
      textKey: 'intro.step4',
      characters: [{ characterId: 'kafka', emotion: 'happy', position: 'center' }],
    },
    {
      type: 'narration',
      textKey: 'intro.narration2',
    },
  ],
}
