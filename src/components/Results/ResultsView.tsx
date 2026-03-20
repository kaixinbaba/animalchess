import type { GameState, Side } from '@shared/types'
import { SIDE_NAMES } from '@shared/constants'

interface ResultsViewProps {
  state: GameState
  perspective: Side
  onPlayAgain: () => void
  onBackToLobby: () => void
}

export default function ResultsView({ state, perspective, onPlayAgain, onBackToLobby }: ResultsViewProps) {
  const isWinner = state.winner === perspective

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.7)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
      backdropFilter: 'blur(8px)',
    }}>
      <div style={{
        background: 'linear-gradient(135deg, #1a1a2e, #16213e)',
        borderRadius: '16px',
        padding: '40px',
        textAlign: 'center',
        border: `2px solid ${isWinner ? '#ffd700' : '#e74c3c'}`,
        boxShadow: `0 0 40px ${isWinner ? 'rgba(255,215,0,0.3)' : 'rgba(231,76,60,0.3)'}`,
        maxWidth: '400px',
        width: '90%',
      }}>
        <div style={{
          fontSize: '48px',
          marginBottom: '12px',
        }}>
          {isWinner ? '🏆' : '💫'}
        </div>
        <h2 style={{
          fontSize: '28px',
          fontWeight: 700,
          fontFamily: "'Noto Serif SC', serif",
          color: isWinner ? '#ffd700' : '#e74c3c',
          marginBottom: '8px',
        }}>
          {isWinner ? '胜利！' : '败北'}
        </h2>
        <p style={{
          color: 'var(--color-text-secondary)',
          fontSize: '14px',
          marginBottom: '24px',
        }}>
          {SIDE_NAMES[state.winner!]}{state.winReason}
        </p>

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
          <button onClick={onPlayAgain} style={{
            padding: '10px 24px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #e94560, #c0392b)',
            color: '#fff',
            fontSize: '14px',
            fontWeight: 600,
          }}>
            再来一局
          </button>
          <button onClick={onBackToLobby} style={{
            padding: '10px 24px',
            borderRadius: '8px',
            background: 'rgba(255,255,255,0.1)',
            color: '#fff',
            fontSize: '14px',
            fontWeight: 600,
            border: '1px solid rgba(255,255,255,0.2)',
          }}>
            返回大厅
          </button>
        </div>
      </div>
    </div>
  )
}
