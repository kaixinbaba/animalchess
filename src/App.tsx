import { useState } from 'react'
import type { HeroId, Side } from '@shared/types'
import LobbyView from './components/Lobby/LobbyView'
import HeroSelect from './components/Lobby/HeroSelect'
import GameView from './components/Game/GameView'
import ChatPanel from './components/Chat/ChatPanel'
import { useLocalGame } from './hooks/useLocalGame'
import { useSocket } from './hooks/useSocket'
import { useGameState } from './hooks/useGameState'

type AppScreen = 'lobby' | 'hero_select_local' | 'local_game' | 'waiting_room' | 'hero_select_online' | 'online_game'

export default function App() {
  const [screen, setScreen] = useState<AppScreen>('lobby')
  const [localPerspective, setLocalPerspective] = useState<Side>('red')

  // 本地游戏
  const localGame = useLocalGame()

  // 联网游戏
  const {
    connected, roomCode, side, opponentName, opponentReady,
    gameState: onlineGameState, chatMessages, error,
    createRoom, joinRoom, leaveRoom, selectHero, readyUp,
    sendMove, sendAbility, surrender: onlineSurrender, sendChat, clearError,
  } = useSocket()

  const onlineControls = useGameState(
    onlineGameState, side, sendMove, sendAbility,
  )

  // 处理本地英雄选择完成
  const handleLocalHeroConfirm = (redHero: HeroId, blueHero: HeroId) => {
    localGame.startGame(redHero, blueHero)
    setLocalPerspective('red')
    setScreen('local_game')
  }

  // 处理联网房间创建
  const handleCreateRoom = (name: string) => {
    createRoom(name)
    setScreen('waiting_room')
  }

  // 处理联网加入房间
  const handleJoinRoom = (code: string, name: string) => {
    joinRoom(code, name)
    setScreen('waiting_room')
  }

  // 本地对战切换视角
  const togglePerspective = () => {
    setLocalPerspective(prev => prev === 'red' ? 'blue' : 'red')
  }

  // 渲染等待房间
  const renderWaitingRoom = () => (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '24px',
      padding: '40px',
    }}>
      <h2 style={{
        fontSize: '24px',
        fontWeight: 700,
        fontFamily: "'Noto Serif SC', serif",
      }}>
        等待对手
      </h2>

      {roomCode && (
        <div style={{
          textAlign: 'center',
        }}>
          <p style={{ color: '#778', fontSize: '14px', marginBottom: '8px' }}>房间码</p>
          <div style={{
            fontSize: '36px',
            fontWeight: 700,
            letterSpacing: '8px',
            color: '#ffd700',
            background: 'rgba(255,215,0,0.1)',
            padding: '12px 24px',
            borderRadius: '12px',
            border: '1px solid rgba(255,215,0,0.3)',
          }}>
            {roomCode}
          </div>
        </div>
      )}

      {side && (
        <p style={{ color: side === 'red' ? '#e74c3c' : '#3498db', fontSize: '14px' }}>
          你是{side === 'red' ? '红方' : '蓝方'}
        </p>
      )}

      {opponentName ? (
        <div style={{
          background: 'rgba(46,204,113,0.1)',
          border: '1px solid rgba(46,204,113,0.3)',
          borderRadius: '8px',
          padding: '12px 20px',
          color: '#2ecc71',
        }}>
          对手 <strong>{opponentName}</strong> 已加入！
          <button
            onClick={() => setScreen('hero_select_online')}
            style={{
              display: 'block',
              margin: '12px auto 0',
              padding: '8px 20px',
              borderRadius: '6px',
              background: 'linear-gradient(135deg, #e94560, #c0392b)',
              color: '#fff',
              fontSize: '14px',
              fontWeight: 600,
              border: 'none',
              cursor: 'pointer',
            }}
          >
            选择英雄
          </button>
        </div>
      ) : (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          color: '#778',
        }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: '#f39c12',
            animation: 'pulse 1.5s infinite',
          }} />
          等待对手加入...
        </div>
      )}

      {error && (
        <div style={{
          background: 'rgba(231,76,60,0.1)',
          border: '1px solid rgba(231,76,60,0.3)',
          borderRadius: '8px',
          padding: '10px 16px',
          color: '#e74c3c',
          fontSize: '13px',
        }}>
          {error}
        </div>
      )}

      <button
        onClick={() => { leaveRoom(); setScreen('lobby') }}
        style={{
          padding: '8px 20px',
          borderRadius: '6px',
          background: 'rgba(255,255,255,0.08)',
          color: '#fff',
          fontSize: '13px',
          border: '1px solid rgba(255,255,255,0.15)',
          cursor: 'pointer',
        }}
      >
        离开房间
      </button>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  )

  // 联网英雄选择确认
  const handleOnlineHeroConfirm = (redHero: HeroId, blueHero: HeroId) => {
    // 在线模式下只需选一个英雄（自己的）
    const myHero = side === 'red' ? redHero : blueHero
    selectHero(myHero)
    readyUp()
    setScreen('online_game')
  }

  return (
    <>
      {screen === 'lobby' && (
        <LobbyView
          onLocalGame={() => setScreen('hero_select_local')}
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
        />
      )}

      {screen === 'hero_select_local' && (
        <HeroSelect
          mode="local"
          onConfirm={handleLocalHeroConfirm}
          onBack={() => setScreen('lobby')}
        />
      )}

      {screen === 'local_game' && localGame.gameState && (
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
          <GameView
            state={localGame.gameState}
            perspective={localPerspective}
            selectedPieceId={localGame.selectedPieceId}
            isAbilityMode={localGame.isAbilityMode}
            onSelectPiece={localGame.selectPiece}
            onMovePiece={localGame.movePiece}
            onActivateAbility={localGame.activateAbility}
            onSurrender={() => localGame.surrender(localGame.gameState!.currentTurn)}
            onPlayAgain={() => setScreen('hero_select_local')}
            onBackToLobby={() => { localGame.resetGame(); setScreen('lobby') }}
          />
          {/* 切换视角按钮 */}
          <button
            onClick={togglePerspective}
            style={{
              position: 'fixed',
              top: '16px',
              right: '16px',
              padding: '6px 12px',
              borderRadius: '6px',
              background: 'rgba(255,255,255,0.1)',
              color: '#fff',
              fontSize: '12px',
              border: '1px solid rgba(255,255,255,0.2)',
              zIndex: 30,
              cursor: 'pointer',
            }}
          >
            🔄 切换视角
          </button>
        </div>
      )}

      {screen === 'waiting_room' && renderWaitingRoom()}

      {screen === 'hero_select_online' && (
        <HeroSelect
          mode="online"
          onConfirm={handleOnlineHeroConfirm}
          onBack={() => setScreen('waiting_room')}
        />
      )}

      {screen === 'online_game' && onlineGameState && side && (
        <div style={{ position: 'relative', width: '100%', height: '100%' }}>
          <GameView
            state={onlineGameState}
            perspective={side}
            selectedPieceId={onlineControls.selectedPieceId}
            isAbilityMode={onlineControls.isAbilityMode}
            onSelectPiece={onlineControls.selectPiece}
            onMovePiece={onlineControls.movePiece}
            onActivateAbility={onlineControls.activateAbility}
            onSurrender={onlineSurrender}
            onPlayAgain={() => setScreen('hero_select_online')}
            onBackToLobby={() => { leaveRoom(); setScreen('lobby') }}
          />
          <ChatPanel
            messages={chatMessages}
            onSend={sendChat}
            playerName={opponentName ? '我' : ''}
          />
        </div>
      )}
    </>
  )
}
