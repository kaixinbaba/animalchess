import type { ActiveEffect, AnimalType, Board, GameState, MoveAction, Piece, Position, Side } from './types'
import { ANIMAL_RANK, BOARD_COLS, BOARD_ROWS, WATER_POSITIONS } from './constants'

// ====== 位置工具 ======

export function posEqual(a: Position, b: Position): boolean {
  return a.row === b.row && a.col === b.col
}

export function isInBounds(pos: Position): boolean {
  return pos.row >= 0 && pos.row < BOARD_ROWS && pos.col >= 0 && pos.col < BOARD_COLS
}

export function isWater(pos: Position): boolean {
  return WATER_POSITIONS.some(w => posEqual(w, pos))
}

export function isInOwnHalf(side: Side, pos: Position): boolean {
  return side === 'red' ? pos.row >= 5 : pos.row <= 3
}

export function isInOpponentHalf(side: Side, pos: Position): boolean {
  return side === 'red' ? pos.row <= 3 : pos.row >= 5
}

// ====== 棋子查找 ======

export function getPieceAt(pieces: Piece[], pos: Position): Piece | undefined {
  return pieces.find(p => p.isAlive && posEqual(p.position, pos))
}

export function getPieceById(pieces: Piece[], id: string): Piece | undefined {
  return pieces.find(p => p.id === id)
}

// ====== 等级计算（含英雄被动和陷阱） ======

export function getEffectiveRank(
  piece: Piece,
  board: Board,
  state: GameState
): number {
  const cell = board[piece.position.row][piece.position.col]

  // 陷阱效果优先：在对方陷阱上等级归0
  if (cell.type === 'trap' && cell.owner !== piece.side) {
    return 0
  }

  let rank = ANIMAL_RANK[piece.animal]

  // 英雄被动加成
  const player = state.players[piece.side]
  if (player.hero) {
    const heroId = player.hero.heroId
    if (heroId === 'forest_sage') {
      // 森林贤者：鼠猫狗狼在己方半场 +1
      const boosted: AnimalType[] = ['rat', 'cat', 'dog', 'wolf']
      if (boosted.includes(piece.animal) && isInOwnHalf(piece.side, piece.position)) {
        rank += 1
      }
    } else if (heroId === 'jungle_hunter') {
      // 丛林猎手：象狮虎豹在对方半场 +1
      const boosted: AnimalType[] = ['elephant', 'lion', 'tiger', 'leopard']
      if (boosted.includes(piece.animal) && isInOpponentHalf(piece.side, piece.position)) {
        rank += 1
      }
    }
  }

  return rank
}

// ====== 保护效果检查 ======

export function isProtected(pieceId: string, effects: ActiveEffect[]): boolean {
  return effects.some(
    e => e.type === 'protection' && e.pieceId === pieceId && e.turnsRemaining > 0
  )
}

// ====== 吃子判定 ======

export function canCapture(
  attacker: Piece,
  defender: Piece,
  board: Board,
  state: GameState
): boolean {
  if (attacker.side === defender.side) return false
  if (!attacker.isAlive || !defender.isAlive) return false

  // 被保护的棋子不能被吃
  if (isProtected(defender.id, state.activeEffects)) return false

  const attackerRank = getEffectiveRank(attacker, board, state)
  const defenderRank = getEffectiveRank(defender, board, state)

  // 鼠吃象的特殊规则
  if (attacker.animal === 'rat' && defender.animal === 'elephant') {
    // 水中鼠不能吃陆地象
    if (isWater(attacker.position) && !isWater(defender.position)) {
      return false
    }
    return true
  }

  // 象不能吃鼠
  if (attacker.animal === 'elephant' && defender.animal === 'rat') {
    return false
  }

  return attackerRank >= defenderRank
}

// ====== 移动验证 ======

// 狮虎跳河逻辑
function getJumpTarget(from: Position, to: Position, pieces: Piece[]): Position | null {
  const dRow = to.row - from.row
  const dCol = to.col - from.col

  // 只能水平或垂直跳
  if (dRow !== 0 && dCol !== 0) return null

  const stepRow = dRow === 0 ? 0 : dRow > 0 ? 1 : -1
  const stepCol = dCol === 0 ? 0 : dCol > 0 ? 1 : -1

  let currentRow = from.row + stepRow
  let currentCol = from.col + stepCol

  // 检查路径上是否都是水域
  while (currentRow !== to.row || currentCol !== to.col) {
    const pos = { row: currentRow, col: currentCol }
    if (!isWater(pos)) return null

    // 检查水中是否有鼠阻挡
    const pieceInWater = getPieceAt(pieces, pos)
    if (pieceInWater) return null

    currentRow += stepRow
    currentCol += stepCol
  }

  // 目标位置不能是水域
  if (isWater(to)) return null

  return to
}

export function getValidMoves(piece: Piece, state: GameState): Position[] {
  if (!piece.isAlive) return []

  const { board, pieces } = state
  const moves: Position[] = []
  const directions = [
    { row: -1, col: 0 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: 0, col: 1 },
  ]

  for (const dir of directions) {
    const target: Position = {
      row: piece.position.row + dir.row,
      col: piece.position.col + dir.col,
    }

    if (!isInBounds(target)) continue

    const cell = board[target.row][target.col]
    const targetPiece = getPieceAt(pieces, target)

    // 不能进入己方兽穴
    if (cell.type === 'den' && cell.owner === piece.side) continue

    // 水域处理
    if (isWater(target)) {
      // 只有鼠可以下水
      if (piece.animal === 'rat') {
        if (targetPiece && targetPiece.side !== piece.side) {
          // 水中可以吃水中的鼠
          if (isWater(piece.position) && canCapture(piece, targetPiece, board, state)) {
            moves.push(target)
          }
        } else if (!targetPiece) {
          moves.push(target)
        }
      } else if (piece.animal === 'lion' || piece.animal === 'tiger') {
        // 狮虎跳河
        // 计算跳跃方向上的落点
        let jumpRow = piece.position.row
        let jumpCol = piece.position.col

        if (dir.row !== 0) {
          // 纵向跳
          jumpRow = piece.position.row + dir.row
          while (isInBounds({ row: jumpRow, col: jumpCol }) && isWater({ row: jumpRow, col: jumpCol })) {
            jumpRow += dir.row
          }
        } else {
          // 横向跳
          jumpCol = piece.position.col + dir.col
          while (isInBounds({ row: jumpRow, col: jumpCol }) && isWater({ row: jumpRow, col: jumpCol })) {
            jumpCol += dir.col
          }
        }

        const jumpTarget = { row: jumpRow, col: jumpCol }
        if (isInBounds(jumpTarget) && !isWater(jumpTarget)) {
          const jumpResult = getJumpTarget(piece.position, jumpTarget, pieces)
          if (jumpResult) {
            const jumpTargetPiece = getPieceAt(pieces, jumpTarget)
            const jumpCell = board[jumpTarget.row][jumpTarget.col]

            if (jumpCell.type === 'den' && jumpCell.owner === piece.side) {
              // 不能跳进己方兽穴
            } else if (!jumpTargetPiece) {
              moves.push(jumpTarget)
            } else if (jumpTargetPiece.side !== piece.side && canCapture(piece, jumpTargetPiece, board, state)) {
              moves.push(jumpTarget)
            }
          }
        }
      }
      // 其他动物不能进入水域
      continue
    }

    // 陆地目标
    if (!targetPiece) {
      // 鼠从水中上岸（上岸时不能吃子，只能移动到空位）
      if (piece.animal === 'rat' && isWater(piece.position)) {
        moves.push(target)
      } else if (!isWater(piece.position)) {
        moves.push(target)
      }
    } else if (targetPiece.side !== piece.side) {
      // 水中鼠不能吃陆地上的棋子（除了水中的鼠）
      if (piece.animal === 'rat' && isWater(piece.position)) {
        continue
      }
      if (canCapture(piece, targetPiece, board, state)) {
        moves.push(target)
      }
    }
  }

  return moves
}

// ====== 执行移动 ======

export function executeMove(state: GameState, action: MoveAction): GameState {
  const newState = structuredClone(state)
  const piece = getPieceById(newState.pieces, action.pieceId)
  if (!piece) return state

  // 检查目标位置是否有敌方棋子
  const targetPiece = getPieceAt(newState.pieces, action.to)
  if (targetPiece && targetPiece.side !== piece.side) {
    targetPiece.isAlive = false
    action.captured = targetPiece.id
  }

  piece.position = { ...action.to }
  newState.lastAction = action

  return newState
}

// ====== 胜负判定 ======

export function checkWinCondition(state: GameState): { winner: Side; reason: string } | null {
  // 检查兽穴占领
  for (const piece of state.pieces) {
    if (!piece.isAlive) continue
    const cell = state.board[piece.position.row][piece.position.col]
    if (cell.type === 'den' && cell.owner !== piece.side) {
      return {
        winner: piece.side,
        reason: '占领了对方兽穴',
      }
    }
  }

  // 检查是否吃光对方棋子
  const redAlive = state.pieces.filter(p => p.side === 'red' && p.isAlive)
  const blueAlive = state.pieces.filter(p => p.side === 'blue' && p.isAlive)

  if (redAlive.length === 0) {
    return { winner: 'blue', reason: '消灭了对方所有棋子' }
  }
  if (blueAlive.length === 0) {
    return { winner: 'red', reason: '消灭了对方所有棋子' }
  }

  // 检查当前玩家是否无子可动
  const currentPieces = state.pieces.filter(p => p.side === state.currentTurn && p.isAlive)
  const hasValidMove = currentPieces.some(p => getValidMoves(p, state).length > 0)
  if (!hasValidMove) {
    const winner = state.currentTurn === 'red' ? 'blue' : 'red'
    return { winner, reason: '对方无子可动' }
  }

  return null
}

// ====== 回合结束处理 ======

export function endTurn(state: GameState): GameState {
  const newState = structuredClone(state)

  // 更新保护效果的回合数
  newState.activeEffects = newState.activeEffects
    .map(effect => {
      if (effect.type === 'protection') {
        return { ...effect, turnsRemaining: effect.turnsRemaining - 1 }
      }
      return effect
    })
    .filter(effect => {
      if (effect.type === 'protection') return effect.turnsRemaining > 0
      return true
    })

  // 清除双移效果
  newState.activeEffects = newState.activeEffects.filter(e => e.type !== 'double_move')

  // 更新技能冷却
  const currentPlayer = newState.players[newState.currentTurn]
  if (currentPlayer.hero && currentPlayer.hero.activeCooldownRemaining > 0) {
    currentPlayer.hero.activeCooldownRemaining -= 1
  }
  currentPlayer.hero && (currentPlayer.hero.activeUsedThisTurn = false)

  // 切换回合
  newState.currentTurn = newState.currentTurn === 'red' ? 'blue' : 'red'
  newState.turnNumber += 1

  // 检查胜负
  const winResult = checkWinCondition(newState)
  if (winResult) {
    newState.winner = winResult.winner
    newState.winReason = winResult.reason
    newState.phase = 'finished'
  }

  return newState
}

// ====== 验证完整移动 ======

export function validateMove(
  state: GameState,
  pieceId: string,
  to: Position
): { valid: boolean; reason?: string } {
  if (state.phase !== 'playing') {
    return { valid: false, reason: '游戏未在进行中' }
  }

  const piece = getPieceById(state.pieces, pieceId)
  if (!piece) {
    return { valid: false, reason: '棋子不存在' }
  }

  if (!piece.isAlive) {
    return { valid: false, reason: '棋子已被吃' }
  }

  if (piece.side !== state.currentTurn) {
    return { valid: false, reason: '不是你的回合' }
  }

  const validMoves = getValidMoves(piece, state)
  if (!validMoves.some(m => posEqual(m, to))) {
    return { valid: false, reason: '无效的移动位置' }
  }

  return { valid: true }
}
