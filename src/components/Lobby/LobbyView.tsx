import { useState } from 'react'
import Button from '../UI/Button'

interface LobbyViewProps {
  onLocalGame: () => void
  onCreateRoom: (name: string) => void
  onJoinRoom: (code: string, name: string) => void
}

export default function LobbyView({ onLocalGame, onCreateRoom, onJoinRoom }: LobbyViewProps) {
  const [mode, setMode] = useState<'menu' | 'create' | 'join'>('menu')
  const [playerName, setPlayerName] = useState('')
  const [roomCode, setRoomCode] = useState('')

  const renderMenu = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%', maxWidth: '300px' }}>
      <Button size="lg" onClick={onLocalGame}>
        本地对战
      </Button>
      <Button size="lg" onClick={() => setMode('create')}>
        创建房间
      </Button>
      <Button size="lg" variant="secondary" onClick={() => setMode('join')}>
        加入房间
      </Button>
    </div>
  )

  const renderCreate = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%', maxWidth: '300px' }}>
      <input
        value={playerName}
        onChange={e => setPlayerName(e.target.value)}
        placeholder="输入你的名字"
        maxLength={12}
        style={{
          padding: '12px 16px',
          borderRadius: '8px',
          background: 'rgba(255,255,255,0.08)',
          color: '#fff',
          fontSize: '14px',
          border: '1px solid rgba(255,255,255,0.15)',
        }}
      />
      <Button
        size="lg"
        disabled={!playerName.trim()}
        onClick={() => onCreateRoom(playerName.trim())}
      >
        创建房间
      </Button>
      <Button size="md" variant="secondary" onClick={() => setMode('menu')}>
        返回
      </Button>
    </div>
  )

  const renderJoin = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%', maxWidth: '300px' }}>
      <input
        value={playerName}
        onChange={e => setPlayerName(e.target.value)}
        placeholder="输入你的名字"
        maxLength={12}
        style={{
          padding: '12px 16px',
          borderRadius: '8px',
          background: 'rgba(255,255,255,0.08)',
          color: '#fff',
          fontSize: '14px',
          border: '1px solid rgba(255,255,255,0.15)',
        }}
      />
      <input
        value={roomCode}
        onChange={e => setRoomCode(e.target.value.toUpperCase())}
        placeholder="输入房间码"
        maxLength={4}
        style={{
          padding: '12px 16px',
          borderRadius: '8px',
          background: 'rgba(255,255,255,0.08)',
          color: '#fff',
          fontSize: '20px',
          fontWeight: 700,
          letterSpacing: '8px',
          textAlign: 'center',
          border: '1px solid rgba(255,255,255,0.15)',
        }}
      />
      <Button
        size="lg"
        disabled={!playerName.trim() || roomCode.length !== 4}
        onClick={() => onJoinRoom(roomCode, playerName.trim())}
      >
        加入
      </Button>
      <Button size="md" variant="secondary" onClick={() => setMode('menu')}>
        返回
      </Button>
    </div>
  )

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '32px',
      padding: '40px 20px',
    }}>
      {/* 标题 */}
      <div style={{ textAlign: 'center' }}>
        <h1 style={{
          fontSize: '48px',
          fontWeight: 700,
          fontFamily: "'Noto Serif SC', serif",
          background: 'linear-gradient(135deg, #ffd700, #e94560, #3498db)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '8px',
        }}>
          斗兽棋
        </h1>
        <p style={{ color: '#778', fontSize: '14px' }}>
          经典策略棋类游戏
        </p>
      </div>

      {/* 装饰动物 */}
      <div style={{ display: 'flex', gap: '8px', fontSize: '28px', opacity: 0.6 }}>
        {'🐭🐱🐶🐺🐆🐯🦁🐘'.split('').filter((_, i) => i % 2 === 0 || true)}
      </div>

      {mode === 'menu' && renderMenu()}
      {mode === 'create' && renderCreate()}
      {mode === 'join' && renderJoin()}
    </div>
  )
}
