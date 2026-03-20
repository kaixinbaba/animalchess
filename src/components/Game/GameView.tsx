import type { GameState, Position, Side, Piece as PieceType } from '@shared/types'
import Board from '../Board/Board'
import TurnIndicator from './TurnIndicator'
import HeroPanel from './HeroPanel'
import CapturedPieces from './CapturedPieces'
import ResultsView from '../Results/ResultsView'

interface GameViewProps {
  state: GameState
  perspective: Side
  selectedPieceId: string | null
  isAbilityMode: boolean
  onSelectPiece: (piece: PieceType) => void
  onMovePiece: (to: Position) => void
  onActivateAbility: () => void
  onSurrender: () => void
  onPlayAgain: () => void
  onBackToLobby: () => void
}

export default function GameView({
  state, perspective, selectedPieceId, isAbilityMode,
  onSelectPiece, onMovePiece, onActivateAbility, onSurrender,
  onPlayAgain, onBackToLobby,
}: GameViewProps) {
  const opponentSide: Side = perspective === 'red' ? 'blue' : 'red'

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '12px',
      padding: '16px',
      height: '100%',
      width: '100%',
      maxWidth: '900px',
    }}>
      {/* 顶部：对方信息 */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        maxWidth: '600px',
      }}>
        <CapturedPieces pieces={state.pieces} side={opponentSide} />
      </div>

      {/* 回合指示 */}
      <TurnIndicator
        currentTurn={state.currentTurn}
        turnNumber={state.turnNumber}
        perspective={perspective}
      />

      {/* 棋盘 */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
        <Board
          state={state}
          perspective={perspective}
          selectedPieceId={selectedPieceId}
          onSelectPiece={onSelectPiece}
          onMovePiece={onMovePiece}
        />
      </div>

      {/* 底部：己方信息 + 操作 */}
      <div style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
        width: '100%',
        maxWidth: '600px',
      }}>
        <div style={{ flex: 1 }}>
          <CapturedPieces pieces={state.pieces} side={perspective} />
        </div>
        <HeroPanel
          state={state}
          side={perspective}
          isAbilityMode={isAbilityMode}
          onActivateAbility={onActivateAbility}
        />
      </div>

      {/* 投降按钮 */}
      <button onClick={onSurrender} style={{
        padding: '6px 16px',
        borderRadius: '6px',
        background: 'rgba(255,255,255,0.05)',
        color: '#e74c3c',
        fontSize: '12px',
        border: '1px solid rgba(231,76,60,0.3)',
      }}>
        投降
      </button>

      {/* 结算画面 */}
      {state.phase === 'finished' && (
        <ResultsView
          state={state}
          perspective={perspective}
          onPlayAgain={onPlayAgain}
          onBackToLobby={onBackToLobby}
        />
      )}
    </div>
  )
}
