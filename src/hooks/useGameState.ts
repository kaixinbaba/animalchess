import { useState, useCallback } from 'react'
import type { GameState, Position, Side, Piece, HeroId } from '@shared/types'
import { validateMove, executeMove, endTurn, getPieceById } from '@shared/rules'
import { useAbility, hasDoubleMove, consumeDoubleMove, canUseAbility } from '@shared/heroes'

export function useGameState(
  gameState: GameState | null,
  side: Side | null,
  sendMove: (pieceId: string, from: Position, to: Position) => void,
  sendAbility: (targetPieceId: string) => void,
) {
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null)
  const [isAbilityMode, setIsAbilityMode] = useState(false)

  const selectPiece = useCallback((piece: Piece) => {
    if (!gameState || !side || gameState.currentTurn !== side) return
    if (piece.side !== side) return

    if (isAbilityMode) {
      sendAbility(piece.id)
      setIsAbilityMode(false)
      setSelectedPieceId(null)
      return
    }

    setSelectedPieceId(piece.id === selectedPieceId ? null : piece.id)
  }, [gameState, side, selectedPieceId, isAbilityMode, sendAbility])

  const movePiece = useCallback((to: Position) => {
    if (!gameState || !side || !selectedPieceId) return
    if (gameState.currentTurn !== side) return

    const piece = getPieceById(gameState.pieces, selectedPieceId)
    if (!piece) return

    const validation = validateMove(gameState, selectedPieceId, to)
    if (!validation.valid) return

    sendMove(selectedPieceId, piece.position, to)
    setSelectedPieceId(null)
  }, [gameState, side, selectedPieceId, sendMove])

  const activateAbility = useCallback(() => {
    if (!gameState || !side) return
    if (!canUseAbility(gameState, side)) return
    setIsAbilityMode(!isAbilityMode)
    setSelectedPieceId(null)
  }, [gameState, side, isAbilityMode])

  return {
    selectedPieceId,
    isAbilityMode,
    selectPiece,
    movePiece,
    activateAbility,
  }
}
