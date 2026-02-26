import { createContext } from 'react'

/** Game area width in px — used by components that need JS-based size calculations */
const GameSizeContext = createContext<number>(0)

export const GameSizeProvider = GameSizeContext.Provider

export default GameSizeContext
