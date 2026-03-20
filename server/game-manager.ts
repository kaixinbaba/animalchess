import type { ServerRoom } from './types'
import type { GameState, Position, Side } from '../shared/types'
import { createBoard, createInitialPieces } from '../shared/constants'
import { validateMove, executeMove, endTurn, checkWinCondition, getPieceById } from '../shared/rules'
import { useAbility, canUseAbility, hasDoubleMove, consumeDoubleMove } from '../shared/heroes'

export function createGameState(room: ServerRoom): GameState {
  const redHero = room.heroSelections.red!.heroId
  const blueHero = room.heroSelections.blue!.heroId

  return {
    phase: 'playing',
    board: createBoard(),
    pieces: createInitialPieces(),
    currentTurn: 'red',
    turnNumber: 1,
    players: {
      red: {
        side: 'red',
        name: room.players.red!.name,
        hero: {
          heroId: redHero,
          activeCooldownRemaining: 0,
          activeUsedThisTurn: false,
        },
      },
      blue: {
        side: 'blue',
        name: room.players.blue!.name,
        hero: {
          heroId: blueHero,
          activeCooldownRemaining: 0,
          activeUsedThisTurn: false,
        },
      },
    },
    activeEffects: [],
    winner: null,
    winReason: null,
    lastAction: null,
  }
}

export function processMove(
  state: GameState,
  side: Side,
  pieceId: string,
  from: Position,
  to: Position,
): { newState: GameState; valid: boolean; reason?: string } {
  // 验证是否轮到该玩家
  if (state.currentTurn !== side) {
    return { newState: state, valid: false, reason: '不是你的回合' }
  }

  // 验证移动
  const validation = validateMove(state, pieceId, to)
  if (!validation.valid) {
    return { newState: state, valid: false, reason: validation.reason }
  }

  const piece = getPieceById(state.pieces, pieceId)
  if (!piece || piece.side !== side) {
    return { newState: state, valid: false, reason: '不是你的棋子' }
  }

  const moveAction = {
    type: 'move' as const,
    pieceId,
    from: { ...from },
    to: { ...to },
  }

  let newState = executeMove(state, moveAction)

  // 检查双移效果
  const dm = hasDoubleMove(newState, pieceId)
  if (dm && dm.movesRemaining > 0) {
    newState = consumeDoubleMove(newState, pieceId)
    const updatedDm = hasDoubleMove(newState, pieceId)
    const movedPiece = getPieceById(newState.pieces, pieceId)

    if (movedPiece?.isAlive && updatedDm && updatedDm.movesRemaining > 0) {
      // 还有第二次移动机会 - 不结束回合
      const winResult = checkWinCondition(newState)
      if (winResult) {
        newState.winner = winResult.winner
        newState.winReason = winResult.reason
        newState.phase = 'finished'
      }
      return { newState, valid: true }
    }
  }

  // 正常结束回合
  newState = endTurn(newState)
  return { newState, valid: true }
}

export function processAbility(
  state: GameState,
  side: Side,
  targetPieceId: string,
): { newState: GameState; valid: boolean; reason?: string } {
  if (state.currentTurn !== side) {
    return { newState: state, valid: false, reason: '不是你的回合' }
  }

  if (!canUseAbility(state, side)) {
    return { newState: state, valid: false, reason: '技能不可用' }
  }

  const newState = useAbility(state, side, targetPieceId)
  if (!newState) {
    return { newState: state, valid: false, reason: '无效的技能目标' }
  }

  return { newState, valid: true }
}

export function processSurrender(state: GameState, side: Side): GameState {
  const newState = structuredClone(state)
  newState.winner = side === 'red' ? 'blue' : 'red'
  newState.winReason = '对方投降'
  newState.phase = 'finished'
  newState.lastAction = { type: 'surrender', side }
  return newState
}
