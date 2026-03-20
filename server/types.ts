import type { GameState, HeroId, Side, ChatMessage } from '../shared/types'

export interface ServerRoom {
  code: string
  players: {
    red?: PlayerConnection
    blue?: PlayerConnection
  }
  heroSelections: {
    red?: { heroId: HeroId; ready: boolean }
    blue?: { heroId: HeroId; ready: boolean }
  }
  gameState: GameState | null
  chatHistory: ChatMessage[]
}

export interface PlayerConnection {
  socketId: string
  name: string
  side: Side
}
