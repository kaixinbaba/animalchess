import { createContext, useContext } from 'react'
import type { GameState, Side } from '@shared/types'

interface GameContextValue {
  gameState: GameState | null
  perspective: Side
  isOnline: boolean
}

export const GameContext = createContext<GameContextValue>({
  gameState: null,
  perspective: 'red',
  isOnline: false,
})

export function useGameContext() {
  return useContext(GameContext)
}
