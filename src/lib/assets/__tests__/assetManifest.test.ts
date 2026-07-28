import { describe, it, expect } from 'vitest'
import { diffAssets, type AssetManifest } from '../assetManifest'

const latest: AssetManifest = {
  version: '2',
  assets: {
    'a.webp': 'hash-a-2',
    'b.webp': 'hash-b-1',
  },
}

describe('アセットマニフェストの差分抽出', () => {
  it('保存済みマニフェストが無いとき、全アセットが対象になる', () => {
    expect(diffAssets(null, latest)).toEqual(['a.webp', 'b.webp'])
  })

  it('ハッシュが違うアセットだけが対象になる', () => {
    const current: AssetManifest = {
      version: '1',
      assets: { 'a.webp': 'hash-a-1', 'b.webp': 'hash-b-1' },
    }
    expect(diffAssets(current, latest)).toEqual(['a.webp'])
  })

  it('全ハッシュが一致すると、対象は空になる', () => {
    const current: AssetManifest = {
      version: '2',
      assets: { 'a.webp': 'hash-a-2', 'b.webp': 'hash-b-1' },
    }
    expect(diffAssets(current, latest)).toEqual([])
  })

  it('新しいマニフェストにだけあるアセットは、対象になる', () => {
    const current: AssetManifest = {
      version: '1',
      assets: { 'b.webp': 'hash-b-1' },
    }
    expect(diffAssets(current, latest)).toEqual(['a.webp'])
  })
})
