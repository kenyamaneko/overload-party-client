import { describe, it, expect } from 'vitest'
import { parseKs } from '../parser'
import type { KsCommand } from '../types'

describe('.ks スクリプトの行分類', () => {
  it('空行とコメント行 (;) は、コマンドにならない', () => {
    expect(parseKs('\n; comment\n')).toEqual([])
  })

  it('ラベル行 (*start) は、ラベルとして解析される', () => {
    expect(parseKs('*start')).toEqual([{ type: 'label', name: 'start' }])
  })

  it('話者行 (#uni) は、話者として解析される', () => {
    expect(parseKs('#uni')).toEqual([{ type: 'speaker', name: 'uni' }])
  })

  it('# だけの行では、話者が外れる (name: null)', () => {
    expect(parseKs('#')).toEqual([{ type: 'speaker', name: null }])
  })

  it('テキストとタグが混在した行は、順に分解される', () => {
    expect(parseKs('こんにちは。[p]')).toEqual([
      { type: 'text', text: 'こんにちは。' },
      { type: 'p' },
    ])
  })
})

describe('.ks インラインタグの解析', () => {
  it('ruby タグで囲んだ文字は、ルビ付きテキストになる', () => {
    expect(parseKs('[ruby text="かなた"]彼方[/ruby]')).toEqual([
      { type: 'text', text: '彼方', ruby: 'かなた' },
    ])
  })

  it('閉じ括弧の無い [ 以降は、テキストとして扱われる', () => {
    expect(parseKs('abc[p')).toEqual([
      { type: 'text', text: 'abc' },
      { type: 'text', text: '[p' },
    ])
  })

  it('引用符付き・引用符なしの属性が両方読める', () => {
    expect(parseKs('[bg storage="bg1.webp" time=300]')).toEqual([
      { type: 'bg', storage: 'bg1.webp', time: 300 },
    ])
  })

  it('未知のタグは、無視されコマンドに現れない', () => {
    expect(parseKs('[unknown_tag]')).toEqual([])
  })

  it('chara_new の faces 属性は、表情名→画像のマップに展開される', () => {
    const [cmd] = parseKs('[chara_new name="uni" storage="uni.webp" faces="smile=a.webp,sad=b.webp"]')
    expect(cmd).toEqual({
      type: 'chara_new',
      name: 'uni',
      jname: 'uni',
      color: '#ffffff',
      storage: 'uni.webp',
      faces: { smile: 'a.webp', sad: 'b.webp' },
    })
  })

  it('chara_new に faces 属性が無いとき、faces は undefined になる', () => {
    const [cmd] = parseKs('[chara_new name="uni" storage="uni.webp"]')
    expect((cmd as { faces?: unknown }).faces).toBeUndefined()
  })
})

describe('.ks タグ種別ごとの解析 (系統代表)', () => {
  it.each<{ label: string; line: string; expected: KsCommand }>([
    { label: '制御 [p] (ページ送り待ち)', line: '[p]', expected: { type: 'p' } },
    { label: '制御 [l] (行送り待ち)', line: '[l]', expected: { type: 'l' } },
    { label: '制御 [r] (改行)', line: '[r]', expected: { type: 'r' } },
    { label: '制御 [s] (選択待ちで停止)', line: '[s]', expected: { type: 's' } },
    { label: '制御 [cm] (メッセージクリア)', line: '[cm]', expected: { type: 'cm' } },
    { label: 'jump タグ', line: '[jump target="*next"]', expected: { type: 'jump', target: '*next' } },
    { label: 'wait タグ', line: '[wait time=500]', expected: { type: 'wait', time: 500 } },
    {
      label: 'bg_transition タグ',
      line: '[bg_transition method="fade"]',
      expected: { type: 'bg_transition', method: 'fade' },
    },
    {
      label: 'chara_show タグ',
      line: '[chara_show name="uni" position="center"]',
      expected: { type: 'chara_show', name: 'uni', position: 'center', transition: undefined },
    },
    {
      label: 'chara_hide タグ',
      line: '[chara_hide name="uni"]',
      expected: { type: 'chara_hide', name: 'uni', transition: undefined },
    },
    {
      label: 'chara_mod タグ',
      line: '[chara_mod name="uni" face="smile"]',
      expected: { type: 'chara_mod', name: 'uni', face: 'smile' },
    },
    {
      label: 'chara_move タグ',
      line: '[chara_move name="uni" position="left"]',
      expected: { type: 'chara_move', name: 'uni', position: 'left' },
    },
    {
      label: 'glink タグ',
      line: '[glink text="はい" target="*yes"]',
      expected: { type: 'glink', text: 'はい', target: '*yes', color: undefined },
    },
    {
      label: 'bgm タグ',
      line: '[bgm storage="theme.mp3"]',
      expected: { type: 'bgm', storage: 'theme.mp3', loop: true },
    },
    { label: 'stopbgm タグ', line: '[stopbgm]', expected: { type: 'stopbgm' } },
    { label: 'se タグ', line: '[se storage="click.mp3"]', expected: { type: 'se', storage: 'click.mp3' } },
  ])('$label は、対応するコマンドとして解析される', ({ line, expected }) => {
    expect(parseKs(line)).toEqual([expected])
  })
})
