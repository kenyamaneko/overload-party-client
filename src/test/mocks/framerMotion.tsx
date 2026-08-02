import type { ComponentType, ElementType, ReactNode } from 'react'

const ANIMATION_PROPS = ['initial', 'animate', 'exit', 'transition', 'whileTap', 'whileHover']

/**
 * framer-motion をアニメーション抜きの素の DOM 要素に置き換えるモックを作る。
 *
 * motion.* は多数のタグ (div/button/form/p/span 等) が各画面で使われるため、個別列挙の
 * 代わりに Proxy で委譲する。AnimatePresence は即座に子要素を描画し、mode="wait" の
 * exit 待ちに依存しない画面切り替えの検証を可能にする。
 */
export function createFramerMotionMock() {
  // タグごとにコンポーネント参照をキャッシュする。get トラップの度に新しい関数を返すと、
  // 再レンダーのたびに React が別コンポーネント型とみなして DOM ごとアンマウント/
  // リマウントしてしまい、要素参照を跨いだ連続クリックが壊れる。
  const componentCache = new Map<string, ComponentType<Record<string, unknown>>>()

  const motion = new Proxy(
    {},
    {
      get: (_target, tag: string) => {
        const cached = componentCache.get(tag)
        if (cached) return cached
        // JSX は小文字タグ名をホスト要素の文字列リテラルとして扱うため、動的なタグ名を
        // 渡すには大文字始まりのローカル変数に束縛する必要がある。
        const Tag = tag as unknown as ElementType
        const component = ({ children, ...props }: Record<string, unknown>) => {
          const rest = { ...props }
          for (const key of ANIMATION_PROPS) delete rest[key]
          return <Tag {...rest}>{children as ReactNode}</Tag>
        }
        componentCache.set(tag, component)
        return component
      },
    },
  )

  return {
    motion,
    AnimatePresence: ({ children }: { children: ReactNode }) => children,
  }
}
