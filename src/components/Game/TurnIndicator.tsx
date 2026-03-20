import type { Side } from '@shared/types'
import { SIDE_NAMES } from '@shared/constants'

interface TurnIndicatorProps {
  currentTurn: Side
  turnNumber: number
  perspective: Side
}

export default function TurnIndicator({ currentTurn, turnNumber, perspective }: TurnIndicatorProps) {
  const isMyTurn = currentTurn === perspective

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '8px 16px',
      background: isMyTurn
        ? 'linear-gradient(135deg, rgba(233,69,96,0.3), rgba(233,69,96,0.1))'
        : 'rgba(255,255,255,0.05)',
      borderRadius: '8px',
      border: isMyTurn ? '1px solid rgba(233,69,96,0.5)' : '1px solid rgba(255,255,255,0.1)',
      transition: 'all 0.3s ease',
    }}>
      <div style={{
        width: '12px',
        height: '12px',
        borderRadius: '50%',
        background: currentTurn === 'red' ? '#e74c3c' : '#3498db',
        boxShadow: `0 0 8px ${currentTurn === 'red' ? '#e74c3c' : '#3498db'}`,
        animation: isMyTurn ? 'pulse 1.5s infinite' : 'none',
      }} />
      <span style={{ fontSize: '14px', fontWeight: 500 }}>
        第 {turnNumber} 回合 · {isMyTurn ? '你的回合' : `${SIDE_NAMES[currentTurn]}行动中`}
      </span>
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.3); }
        }
      `}</style>
    </div>
  )
}
