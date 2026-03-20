import type { Position } from '@shared/types'

interface MoveIndicatorProps {
  position: Position
  onClick: () => void
}

export default function MoveIndicator({ position, onClick }: MoveIndicatorProps) {
  const x = position.col * 100 + 50
  const y = position.row * 100 + 50

  return (
    <g onClick={onClick} style={{ cursor: 'pointer' }}>
      <circle cx={x} cy={y} r="16" fill="rgba(0,230,118,0.5)"
        stroke="rgba(0,230,118,0.8)" strokeWidth="2">
        <animate attributeName="r" values="14;18;14" dur="1.5s" repeatCount="indefinite" />
      </circle>
    </g>
  )
}
