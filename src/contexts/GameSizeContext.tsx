import { createContext } from 'react'

/** ゲーム画面幅（px） — JS ベースのサイズ計算が必要なコンポーネントで使用 */
const GameSizeContext = createContext<number>(0)

/** GameSizeProvider はゲーム画面幅を子コンポーネントに提供する Provider です */
export const GameSizeProvider = GameSizeContext.Provider

export default GameSizeContext
