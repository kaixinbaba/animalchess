import type { Piece, Side } from '@shared/types'
import { ANIMAL_NAMES } from '@shared/constants'

interface CapturedPiecesProps {
  pieces: Piece[]
  side: Side
}

export default function CapturedPieces({ pieces, side }: CapturedPiecesProps) {
  const captured = pieces.filter(p => !p.isAlive && p.side === side)

  if (captured.length === 0) return null

  return (
    <div style={{
      display: 'flex',
      flexWrap: 'wrap',
      gap: '4px',
      padding: '4px 8px',
      background: 'rgba(255,255,255,0.05)',
      borderRadius: '6px',
      minHeight: '28px',
    }}>
      {captured.map(p => (
        <span key={p.id} style={{
          fontSize: '14px',
          color: side === 'red' ? '#e74c3c' : '#3498db',
          opacity: 0.6,
          textDecoration: 'line-through',
        }}>
          {ANIMAL_NAMES[p.animal]}
        </span>
      ))}
    </div>
  )
}
