// ====== 基础类型 ======

export type Side = 'red' | 'blue'

export type AnimalType = 'rat' | 'cat' | 'dog' | 'wolf' | 'leopard' | 'tiger' | 'lion' | 'elephant'

export type CellType = 'land' | 'water' | 'trap' | 'den'

export type HeroId = 'forest_sage' | 'jungle_hunter'

export type GamePhase = 'lobby' | 'hero_select' | 'playing' | 'finished'

export interface Position {
  row: number
  col: number
}

// ====== 棋子 ======

export interface Piece {
  id: string           // e.g. "red_rat", "blue_lion"
  animal: AnimalType
  side: Side
  position: Position
  isAlive: boolean
}

// ====== 棋盘 ======

export interface Cell {
  type: CellType
  owner?: Side         // 陷阱和兽穴的归属方
}

export type Board = Cell[][]  // board[row][col]

// ====== 英雄 ======

export interface HeroDefinition {
  id: HeroId
  name: string
  title: string
  description: string
  passiveDescription: string
  activeDescription: string
  activeCooldown: number
}

export interface HeroState {
  heroId: HeroId
  activeCooldownRemaining: number
  activeUsedThisTurn: boolean
}

// ====== 技能效果 ======

export interface ProtectionEffect {
  type: 'protection'
  pieceId: string
  turnsRemaining: number
}

export interface DoubleMovePending {
  type: 'double_move'
  pieceId: string
  movesRemaining: number  // 0, 1, or 2
}

export type ActiveEffect = ProtectionEffect | DoubleMovePending

// ====== 游戏状态 ======

export interface PlayerState {
  side: Side
  name: string
  hero: HeroState | null
}

export interface GameState {
  phase: GamePhase
  board: Board
  pieces: Piece[]
  currentTurn: Side
  turnNumber: number
  players: {
    red: PlayerState
    blue: PlayerState
  }
  activeEffects: ActiveEffect[]
  winner: Side | null
  winReason: string | null
  lastAction: GameAction | null
}

// ====== 游戏动作 ======

export interface MoveAction {
  type: 'move'
  pieceId: string
  from: Position
  to: Position
  captured?: string  // 被吃棋子的 id
}

export interface AbilityAction {
  type: 'ability'
  heroId: HeroId
  targetPieceId: string
}

export interface SurrenderAction {
  type: 'surrender'
  side: Side
}

export type GameAction = MoveAction | AbilityAction | SurrenderAction

// ====== 房间 ======

export interface RoomInfo {
  code: string
  players: { red?: string; blue?: string }
  phase: GamePhase
}

// ====== 聊天 ======

export interface ChatMessage {
  sender: string
  message: string
  timestamp: number
}

// ====== Socket 事件 ======

export interface ClientEvents {
  'room:create': (data: { playerName: string }) => void
  'room:join': (data: { roomCode: string; playerName: string }) => void
  'room:leave': () => void
  'hero:select': (data: { heroId: HeroId }) => void
  'hero:ready': () => void
  'game:move': (data: { pieceId: string; from: Position; to: Position }) => void
  'game:ability': (data: { targetPieceId: string }) => void
  'game:surrender': () => void
  'chat:send': (data: { message: string }) => void
}

export interface ServerEvents {
  'room:created': (data: { roomCode: string; side: Side }) => void
  'room:joined': (data: { roomCode: string; side: Side }) => void
  'room:opponent-joined': (data: { opponentName: string }) => void
  'room:opponent-left': () => void
  'room:error': (data: { message: string }) => void
  'hero:opponent-ready': () => void
  'hero:both-ready': (data: { opponentHeroId: HeroId }) => void
  'game:start': (data: { state: GameState }) => void
  'game:state-update': (data: { state: GameState; lastAction: GameAction }) => void
  'game:over': (data: { winner: Side; reason: string }) => void
  'chat:message': (data: ChatMessage) => void
}
