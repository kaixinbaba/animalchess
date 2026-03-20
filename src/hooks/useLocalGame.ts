import { useState, useCallback } from 'react'
import type { GameState, HeroId, Position, Side, Piece } from '@shared/types'
import { createBoard, createInitialPieces } from '@shared/constants'
import { validateMove, executeMove, endTurn, checkWinCondition, getValidMoves, getPieceById } from '@shared/rules'
import { useAbility, hasDoubleMove, consumeDoubleMove, canUseAbility } from '@shared/heroes'

function createInitialState(redHero: HeroId, blueHero: HeroId): GameState {
  return {
    phase: 'playing',
    board: createBoard(),
    pieces: createInitialPieces(),
    currentTurn: 'red',
    turnNumber: 1,
    players: {
      red: {
        side: 'red',
        name: '红方',
        hero: {
          heroId: redHero,
          activeCooldownRemaining: 0,
          activeUsedThisTurn: false,
        },
      },
      blue: {
        side: 'blue',
        name: '蓝方',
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

export function useLocalGame() {
  const [gameState, setGameState] = useState<GameState | null>(null)
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null)
  const [isAbilityMode, setIsAbilityMode] = useState(false)

  const startGame = useCallback((redHero: HeroId, blueHero: HeroId) => {
    setGameState(createInitialState(redHero, blueHero))
    setSelectedPieceId(null)
    setIsAbilityMode(false)
  }, [])

  const selectPiece = useCallback((piece: Piece) => {
    if (!gameState || gameState.phase !== 'playing') return
    if (piece.side !== gameState.currentTurn) return

    if (isAbilityMode) {
      // 技能模式下选择目标
      const newState = useAbility(gameState, gameState.currentTurn, piece.id)
      if (newState) {
        setGameState(newState)
        setIsAbilityMode(false)
        setSelectedPieceId(null)
      }
      return
    }

    setSelectedPieceId(piece.id === selectedPieceId ? null : piece.id)
  }, [gameState, selectedPieceId, isAbilityMode])

  const movePiece = useCallback((to: Position) => {
    if (!gameState || !selectedPieceId) return

    const validation = validateMove(gameState, selectedPieceId, to)
    if (!validation.valid) return

    const piece = getPieceById(gameState.pieces, selectedPieceId)
    if (!piece) return

    const moveAction = {
      type: 'move' as const,
      pieceId: selectedPieceId,
      from: { ...piece.position },
      to: { ...to },
    }

    let newState = executeMove(gameState, moveAction)

    // 检查双移效果
    const dm = hasDoubleMove(newState, selectedPieceId)
    if (dm && dm.movesRemaining > 0) {
      newState = consumeDoubleMove(newState, selectedPieceId)
      const updatedDm = hasDoubleMove(newState, selectedPieceId)

      // 检查棋子是否还活着（可能在对方回合被吃）
      const movedPiece = getPieceById(newState.pieces, selectedPieceId)
      if (movedPiece?.isAlive && updatedDm && updatedDm.movesRemaining > 0) {
        // 还有第二次移动机会
        // 先检查胜负
        const winResult = checkWinCondition(newState)
        if (winResult) {
          newState.winner = winResult.winner
          newState.winReason = winResult.reason
          newState.phase = 'finished'
          setGameState(newState)
          setSelectedPieceId(null)
          return
        }

        setGameState(newState)
        setSelectedPieceId(selectedPieceId) // 保持选中
        return
      }
    }

    // 正常结束回合
    newState = endTurn(newState)
    setGameState(newState)
    setSelectedPieceId(null)
  }, [gameState, selectedPieceId])

  const activateAbility = useCallback(() => {
    if (!gameState) return
    if (!canUseAbility(gameState, gameState.currentTurn)) return
    setIsAbilityMode(!isAbilityMode)
    setSelectedPieceId(null)
  }, [gameState, isAbilityMode])

  const surrender = useCallback((side: Side) => {
    if (!gameState) return
    const newState = structuredClone(gameState)
    newState.winner = side === 'red' ? 'blue' : 'red'
    newState.winReason = '对方投降'
    newState.phase = 'finished'
    newState.lastAction = { type: 'surrender', side }
    setGameState(newState)
  }, [gameState])

  const resetGame = useCallback(() => {
    setGameState(null)
    setSelectedPieceId(null)
    setIsAbilityMode(false)
  }, [])

  return {
    gameState,
    selectedPieceId,
    isAbilityMode,
    startGame,
    selectPiece,
    movePiece,
    activateAbility,
    surrender,
    resetGame,
  }
}
