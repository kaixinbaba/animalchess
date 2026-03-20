import type { Piece as PieceType, Side } from '@shared/types'
import { isProtected } from '@shared/rules'
import type { ActiveEffect } from '@shared/types'
import AnimalSVG from '../../assets/pieces/AnimalSVG'

interface PieceProps {
  piece: PieceType
  isSelected: boolean
  isCurrentTurn: boolean
  activeEffects: ActiveEffect[]
  onClick: () => void
  perspective: Side
}

export default function Piece({
  piece, isSelected, isCurrentTurn, activeEffects, onClick, perspective,
}: PieceProps) {
  const x = piece.position.col * 100 + 50
  const y = piece.position.row * 100 + 50

  const hasProtection = isProtected(piece.id, activeEffects)
  const hasDoubleMove = activeEffects.some(
    e => e.type === 'double_move' && e.pieceId === piece.id && e.movesRemaining > 0
  )

  return (
    <g
      onClick={onClick}
      style={{
        cursor: isCurrentTurn ? 'pointer' : 'default',
        transition: 'transform 0.3s ease',
      }}
    >
      {/* 选中光环 */}
      {isSelected && (
        <circle cx={x} cy={y} r="42" fill="none"
          stroke="#ffd700" strokeWidth="3" opacity="0.8">
          <animate attributeName="r" values="40;44;40" dur="1s" repeatCount="indefinite" />
        </circle>
      )}

      {/* 保护光罩 */}
      {hasProtection && (
        <circle cx={x} cy={y} r="44" fill="none"
          stroke="#00ff88" strokeWidth="2.5" strokeDasharray="6 3" opacity="0.7">
          <animateTransform attributeName="transform" type="rotate"
            values={`0 ${x} ${y};360 ${x} ${y}`} dur="4s" repeatCount="indefinite" />
        </circle>
      )}

      {/* 双移标记 */}
      {hasDoubleMove && (
        <circle cx={x} cy={y} r="44" fill="none"
          stroke="#ff6600" strokeWidth="2.5" strokeDasharray="4 4" opacity="0.7">
          <animate attributeName="opacity" values="0.4;0.9;0.4" dur="0.8s" repeatCount="indefinite" />
        </circle>
      )}

      {/* 棋子本体 */}
      <foreignObject x={x - 40} y={y - 40} width="80" height="80">
        <AnimalSVG animal={piece.animal} side={piece.side} size={80} />
      </foreignObject>
    </g>
  )
}
