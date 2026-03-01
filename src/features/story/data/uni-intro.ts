import type { ScenarioData } from '../types'

export const uniIntro: ScenarioData = {
  id: 'uni-intro',
  titleKey: 'uniIntro.title',
  defaultBackground: '/assets/story/bg-digital-world.webp',
  characters: {
    uni: {
      id: 'uni',
      nameKey: 'characters.uni',
      color: '#a3d6ff',
      sprites: {
        normal: '/assets/story/uni-normal.webp',
        happy: '/assets/story/uni-happy.webp',
        serious: '/assets/story/uni-serious.webp',
      },
    },
  },
  steps: [
    {
      type: 'narration',
      textKey: 'uniIntro.narration1',
      backgroundTransition: 'fade',
    },
    {
      type: 'dialogue',
      speakerId: 'uni',
      textKey: 'uniIntro.step1',
      characters: [{ characterId: 'uni', emotion: 'normal', position: 'center' }],
      characterTransition: 'fade',
    },
    {
      type: 'dialogue',
      speakerId: 'uni',
      textKey: 'uniIntro.step2',
      characters: [{ characterId: 'uni', emotion: 'serious', position: 'center' }],
    },
    {
      type: 'choice',
      speakerId: 'uni',
      textKey: 'uniIntro.choice1.prompt',
      characters: [{ characterId: 'uni', emotion: 'normal', position: 'center' }],
      choices: [
        {
          labelKey: 'uniIntro.choice1.optionA',
          responseKey: 'uniIntro.choice1.responseA',
        },
        {
          labelKey: 'uniIntro.choice1.optionB',
          responseKey: 'uniIntro.choice1.responseB',
        },
      ],
    },
    {
      type: 'dialogue',
      speakerId: 'uni',
      textKey: 'uniIntro.step3',
      characters: [{ characterId: 'uni', emotion: 'happy', position: 'center' }],
    },
    {
      type: 'narration',
      textKey: 'uniIntro.narration2',
    },
  ],
}
