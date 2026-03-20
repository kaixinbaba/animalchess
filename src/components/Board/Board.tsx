import { useMemo } from 'react'
import type { GameState, Position, Side, Piece as PieceType } from '@shared/types'
import { getValidMoves, posEqual } from '@shared/rules'
import BoardCell from './BoardCell'
import Piece from './Piece'

interface BoardProps {
  state: GameState
  perspective: Side
  selectedPieceId: string | null
  onSelectPiece: (piece: PieceType) => void
  onMovePiece: (to: Position) => void
}

export default function Board({
  state, perspective, selectedPieceId, onSelectPiece, onMovePiece,
}: BoardProps) {
  const selectedPiece = selectedPieceId
    ? state.pieces.find(p => p.id === selectedPieceId)
    : null

  const validMoves = useMemo(() => {
    if (!selectedPiece) return []
    return getValidMoves(selectedPiece, state)
  }, [selectedPiece, state])

  const lastMovePositions = useMemo(() => {
    if (!state.lastAction || state.lastAction.type !== 'move') return []
    return [state.lastAction.from, state.lastAction.to]
  }, [state.lastAction])

  // 棋盘是否需要旋转（蓝方视角时棋盘翻转）
  const isFlipped = perspective === 'blue'

  const handleCellClick = (row: number, col: number) => {
    const pos = { row, col }
    const pieceAtPos = state.pieces.find(
      p => p.isAlive && posEqual(p.position, pos)
    )

    if (pieceAtPos && pieceAtPos.side === state.currentTurn) {
      onSelectPiece(pieceAtPos)
    } else if (selectedPiece && validMoves.some(m => posEqual(m, pos))) {
      onMovePiece(pos)
    }
  }

  return (
    <svg
      viewBox="0 0 700 900"
      width="100%"
      height="100%"
      style={{
        maxWidth: '420px',
        maxHeight: '540px',
        transform: isFlipped ? 'rotate(180deg)' : 'none',
        filter: 'drop-shadow(0 4px 20px rgba(0,0,0,0.5))',
      }}
    >
      <defs>
        {/* 草地纹理 */}
        <pattern id="grassPattern" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="20" y2="20" stroke="rgba(0,0,0,0.1)" strokeWidth="0.5" />
          <line x1="20" y1="0" x2="0" y2="20" stroke="rgba(0,0,0,0.1)" strokeWidth="0.5" />
        </pattern>
        {/* 水域纹理 */}
        <pattern id="waterPattern" x="0" y="0" width="30" height="15" patternUnits="userSpaceOnUse">
          <path d="M0 7.5 Q7.5 0 15 7.5 T30 7.5" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
        </pattern>
      </defs>

      {/* 棋盘背景 */}
      <rect x="0" y="0" width="700" height="900" fill="#4a7a3a" rx="8" />

      {/* 渲染格子 */}
      {state.board.map((row, ri) =>
        row.map((cell, ci) => (
          <BoardCell
            key={`${ri}-${ci}`}
            cell={cell}
            row={ri}
            col={ci}
            isValidMove={validMoves.some(m => posEqual(m, { row: ri, col: ci }))}
            isSelected={!!selectedPiece && posEqual(selectedPiece.position, { row: ri, col: ci })}
            isLastMove={lastMovePositions.some(p => posEqual(p, { row: ri, col: ci }))}
            onClick={() => handleCellClick(ri, ci)}
            perspective={perspective}
          />
        ))
      )}

      {/* 半场分界线 */}
      <line x1="0" y1="450" x2="700" y2="450"
        stroke="rgba(255,255,255,0.15)" strokeWidth="2" strokeDasharray="8 4" />

      {/* 渲染棋子 */}
      {state.pieces
        .filter(p => p.isAlive)
        .map(piece => (
          <g key={piece.id}
            style={{ transform: isFlipped ? `rotate(180deg)` : 'none', transformOrigin: `${piece.position.col * 100 + 50}px ${piece.position.row * 100 + 50}px` }}
          >
            <Piece
              piece={piece}
              isSelected={piece.id === selectedPieceId}
              isCurrentTurn={piece.side === state.currentTurn}
              activeEffects={state.activeEffects}
              onClick={() => {
                if (piece.side === state.currentTurn) {
                  onSelectPiece(piece)
                } else if (selectedPiece && validMoves.some(m => posEqual(m, piece.position))) {
                  onMovePiece(piece.position)
                }
              }}
              perspective={perspective}
            />
          </g>
        ))}

      {/* 阵营标签 */}
      <text x="350" y="890" textAnchor="middle" fill="rgba(255,255,255,0.3)"
        fontSize="14" fontFamily="'Noto Sans SC', sans-serif"
        style={{ transform: isFlipped ? 'rotate(180deg)' : 'none', transformOrigin: '350px 890px' }}>
        {isFlipped ? '蓝方' : '红方'}
      </text>
      <text x="350" y="18" textAnchor="middle" fill="rgba(255,255,255,0.3)"
        fontSize="14" fontFamily="'Noto Sans SC', sans-serif"
        style={{ transform: isFlipped ? 'rotate(180deg)' : 'none', transformOrigin: '350px 18px' }}>
        {isFlipped ? '红方' : '蓝方'}
      </text>
    </svg>
  )
}
