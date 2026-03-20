import type { AnimalType, Side } from '@shared/types'

interface AnimalSVGProps {
  animal: AnimalType
  side: Side
  size?: number
}

const SIDE_COLORS = {
  red: { primary: '#e74c3c', secondary: '#c0392b', bg: '#ffcccc', text: '#fff' },
  blue: { primary: '#3498db', secondary: '#2980b9', bg: '#cce5ff', text: '#fff' },
}

// 每种动物的简笔 SVG path
const ANIMAL_PATHS: Record<AnimalType, { path: string; viewBox?: string }> = {
  rat: {
    path: 'M24 14c-2-4-6-6-10-6s-6 2-8 5c-1 2-1 4 0 6l3 4c2 2 4 3 7 3 4 0 7-2 9-5 1-2 1-5-1-7zm-10-2c1 0 2 .5 2 1.5s-1 1.5-2 1.5-2-.5-2-1.5.9-1.5 2-1.5zm-4 8c-1 0-1.5-.5-1.5-1s.5-1 1.5-1 1.5.5 1.5 1-.5 1-1.5 1z',
  },
  cat: {
    path: 'M10 8l-4-6h-1l1 7-2 3c0 3 1 6 4 8h8c3-2 4-5 4-8l-2-3 1-7h-1l-4 6h-3zm-1 6c1 0 1.5.7 1.5 1.5S10 17 9 17s-1.5-.7-1.5-1.5S8 14 9 14zm6 0c1 0 1.5.7 1.5 1.5S16 17 15 17s-1.5-.7-1.5-1.5.5-1.5 1.5-1.5zm-4 4l1 1h0l1-1',
  },
  dog: {
    path: 'M8 6C6 6 4 8 4 10v6c0 3 2 5 5 6h6c3-1 5-3 5-6v-6c0-2-2-4-4-4l-1-3h-2l-1 3H8zm1 7c1 0 2 .7 2 1.5S10 16 9 16s-2-.7-2-1.5S8 13 9 13zm6 0c1 0 2 .7 2 1.5s-1 1.5-2 1.5-2-.7-2-1.5.9-1.5 2-1.5zm-4 5c.5.5 1.5.5 2 0',
  },
  wolf: {
    path: 'M7 5L4 2v6L3 11c0 4 3 7 6 8h6c3-1 6-4 6-8l-1-3V2l-3 3H7zm2 8c1 0 2 .7 2 1.5S10 16 9 16s-2-.7-2-1.5.9-1.5 2-1.5zm6 0c1 0 2 .7 2 1.5s-1 1.5-2 1.5-2-.7-2-1.5.9-1.5 2-1.5zM10 18l2 2 2-2',
  },
  leopard: {
    path: 'M12 4c-4 0-8 3-8 8 0 3 2 6 4 7h8c2-1 4-4 4-7 0-5-4-8-8-8zm-3 8c1 0 1.5 1 1.5 2s-.5 2-1.5 2-1.5-1-1.5-2 .5-2 1.5-2zm6 0c1 0 1.5 1 1.5 2s-.5 2-1.5 2-1.5-1-1.5-2 .5-2 1.5-2zM12 18v2m-5-5c-2 0-3 1-4 2m11-2c2 0 3 1 4 2',
  },
  tiger: {
    path: 'M6 4L3 2v5l-1 4c0 4 3 8 7 9h6c4-1 7-5 7-9l-1-4V2l-3 2H6zm6 2c1 0 2 1 2 2s-1 1-2 1-2 0-2-1 1-2 2-2zm-3 6c1 0 2 1 2 2s-.5 1.5-2 1.5-2-.5-2-1.5 1-2 2-2zm6 0c1 0 2 1 2 2s-.5 1.5-2 1.5-2-.5-2-1.5 1-2 2-2zm-3 5l-3 2h6l-3-2',
  },
  lion: {
    path: 'M12 2c-3 0-6 1-7 3-2 1-3 3-3 6 0 4 3 8 7 9h6c4-1 7-5 7-9 0-3-1-5-3-6-1-2-4-3-7-3zm0 4c2 0 3 1 3 2s-1 2-3 2-3-1-3-2 1-2 3-2zm-3 6c1 0 2 1 2 2s-.5 1.5-2 1.5-2-.5-2-1.5 1-2 2-2zm6 0c1 0 2 1 2 2s-.5 1.5-2 1.5-2-.5-2-1.5 1-2 2-2zm-3 5l-2 2h4l-2-2',
  },
  elephant: {
    path: 'M8 4C5 4 3 6 2 9l-1 4c0 3 2 6 5 7h12c3-1 5-4 5-7l-1-4c-1-3-3-5-6-5h-1l1-3h-2l-1 3H9L8 2H6l2 2zm1 8c1.5 0 2.5 1.2 2.5 2.5S10.5 17 9 17s-2.5-1.2-2.5-2.5S7.5 12 9 12zm6 0c1.5 0 2.5 1.2 2.5 2.5S16.5 17 15 17s-2.5-1.2-2.5-2.5S13.5 12 15 12z',
  },
}

const RANK_DISPLAY: Record<AnimalType, string> = {
  rat: '1',
  cat: '2',
  dog: '3',
  wolf: '4',
  leopard: '5',
  tiger: '6',
  lion: '7',
  elephant: '8',
}

const ANIMAL_LABELS: Record<AnimalType, string> = {
  rat: '鼠',
  cat: '猫',
  dog: '狗',
  wolf: '狼',
  leopard: '豹',
  tiger: '虎',
  lion: '狮',
  elephant: '象',
}

export default function AnimalSVG({ animal, side, size = 80 }: AnimalSVGProps) {
  const colors = SIDE_COLORS[side]

  return (
    <svg width={size} height={size} viewBox="0 0 80 80">
      {/* 圆形底座 */}
      <defs>
        <radialGradient id={`bg-${side}-${animal}`} cx="50%" cy="40%" r="50%">
          <stop offset="0%" stopColor={colors.primary} stopOpacity="0.9" />
          <stop offset="100%" stopColor={colors.secondary} stopOpacity="1" />
        </radialGradient>
        <filter id={`shadow-${side}-${animal}`}>
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.4" />
        </filter>
      </defs>

      {/* 底座阴影 */}
      <circle cx="40" cy="42" r="34" fill="rgba(0,0,0,0.3)" />

      {/* 底座 */}
      <circle
        cx="40"
        cy="40"
        r="34"
        fill={`url(#bg-${side}-${animal})`}
        stroke={colors.text}
        strokeWidth="2"
      />

      {/* 内环装饰 */}
      <circle
        cx="40"
        cy="40"
        r="28"
        fill="none"
        stroke={colors.text}
        strokeWidth="0.5"
        strokeOpacity="0.3"
      />

      {/* 汉字 */}
      <text
        x="40"
        y="38"
        textAnchor="middle"
        dominantBaseline="middle"
        fill={colors.text}
        fontSize="28"
        fontWeight="bold"
        fontFamily="'Noto Serif SC', serif"
        filter={`url(#shadow-${side}-${animal})`}
      >
        {ANIMAL_LABELS[animal]}
      </text>

      {/* 等级标记 */}
      <text
        x="40"
        y="58"
        textAnchor="middle"
        dominantBaseline="middle"
        fill={colors.text}
        fontSize="12"
        fontWeight="500"
        opacity="0.7"
      >
        {'★'.repeat(Math.min(Number(RANK_DISPLAY[animal]), 4))}
      </text>
    </svg>
  )
}
