import type { Cell, Side } from '@shared/types'

interface BoardCellProps {
  cell: Cell
  row: number
  col: number
  isValidMove: boolean
  isSelected: boolean
  isLastMove: boolean
  onClick: () => void
  perspective: Side
}

export default function BoardCell({
  cell, row, col, isValidMove, isSelected, isLastMove, onClick, perspective,
}: BoardCellProps) {
  const x = col * 100
  const y = row * 100

  const renderCellContent = () => {
    switch (cell.type) {
      case 'water':
        return (
          <>
            <rect x={x} y={y} width={100} height={100} fill="#2471a3" />
            <rect x={x} y={y} width={100} height={100} fill="url(#waterPattern)" opacity="0.3" />
            {/* 波浪线 */}
            <path
              d={`M${x + 10} ${y + 40} Q${x + 25} ${y + 30} ${x + 40} ${y + 40} T${x + 70} ${y + 40} T${x + 100} ${y + 40}`}
              fill="none"
              stroke="#5dade2"
              strokeWidth="1.5"
              opacity="0.4"
            >
              <animate attributeName="d"
                values={`M${x + 10} ${y + 40} Q${x + 25} ${y + 30} ${x + 40} ${y + 40} T${x + 70} ${y + 40} T${x + 100} ${y + 40};M${x + 10} ${y + 40} Q${x + 25} ${y + 50} ${x + 40} ${y + 40} T${x + 70} ${y + 40} T${x + 100} ${y + 40};M${x + 10} ${y + 40} Q${x + 25} ${y + 30} ${x + 40} ${y + 40} T${x + 70} ${y + 40} T${x + 100} ${y + 40}`}
                dur="3s"
                repeatCount="indefinite"
              />
            </path>
            <path
              d={`M${x + 5} ${y + 60} Q${x + 20} ${y + 50} ${x + 35} ${y + 60} T${x + 65} ${y + 60} T${x + 95} ${y + 60}`}
              fill="none"
              stroke="#85c1e9"
              strokeWidth="1"
              opacity="0.3"
            >
              <animate attributeName="d"
                values={`M${x + 5} ${y + 60} Q${x + 20} ${y + 50} ${x + 35} ${y + 60} T${x + 65} ${y + 60} T${x + 95} ${y + 60};M${x + 5} ${y + 60} Q${x + 20} ${y + 70} ${x + 35} ${y + 60} T${x + 65} ${y + 60} T${x + 95} ${y + 60};M${x + 5} ${y + 60} Q${x + 20} ${y + 50} ${x + 35} ${y + 60} T${x + 65} ${y + 60} T${x + 95} ${y + 60}`}
                dur="4s"
                repeatCount="indefinite"
              />
            </path>
          </>
        )

      case 'trap':
        return (
          <>
            <rect x={x} y={y} width={100} height={100}
              fill={cell.owner === 'red' ? '#8b3a3a' : '#3a4a8b'} />
            {/* 交叉网纹 */}
            <line x1={x + 20} y1={y + 20} x2={x + 80} y2={y + 80}
              stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
            <line x1={x + 80} y1={y + 20} x2={x + 20} y2={y + 80}
              stroke="rgba(255,255,255,0.2)" strokeWidth="2" />
            <text x={x + 50} y={y + 54} textAnchor="middle" dominantBaseline="middle"
              fill="rgba(255,255,255,0.5)" fontSize="16" fontFamily="'Noto Sans SC', sans-serif">
              陷
            </text>
          </>
        )

      case 'den':
        return (
          <>
            <rect x={x} y={y} width={100} height={100}
              fill={cell.owner === 'red' ? '#a04040' : '#404aa0'} />
            {/* 兽穴标记 */}
            <circle cx={x + 50} cy={y + 50} r="30"
              fill="none" stroke="#ffd700" strokeWidth="2" opacity="0.6" />
            <text x={x + 50} y={y + 54} textAnchor="middle" dominantBaseline="middle"
              fill="#ffd700" fontSize="22" fontWeight="bold"
              fontFamily="'Noto Serif SC', serif">
              穴
            </text>
          </>
        )

      default: // land
        return (
          <>
            <rect x={x} y={y} width={100} height={100} fill="#5a8f4a" />
            {/* 细格纹理 */}
            <rect x={x} y={y} width={100} height={100} fill="url(#grassPattern)" opacity="0.15" />
          </>
        )
    }
  }

  return (
    <g onClick={onClick} style={{ cursor: isValidMove ? 'pointer' : 'default' }}>
      {renderCellContent()}

      {/* 网格线 */}
      <rect x={x} y={y} width={100} height={100}
        fill="none" stroke="rgba(0,0,0,0.2)" strokeWidth="0.5" />

      {/* 高亮效果 */}
      {isSelected && (
        <rect x={x + 2} y={y + 2} width={96} height={96}
          fill="rgba(255,255,0,0.3)" rx="4" />
      )}
      {isValidMove && (
        <circle cx={x + 50} cy={y + 50} r="15"
          fill="rgba(0,255,100,0.5)" stroke="rgba(0,255,100,0.8)" strokeWidth="2">
          <animate attributeName="r" values="12;16;12" dur="1.5s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.6;0.9;0.6" dur="1.5s" repeatCount="indefinite" />
        </circle>
      )}
      {isLastMove && (
        <rect x={x + 2} y={y + 2} width={96} height={96}
          fill="rgba(255,165,0,0.2)" rx="4" />
      )}
    </g>
  )
}
