import { useState, useRef, useEffect } from 'react'
import type { ChatMessage } from '@shared/types'

interface ChatPanelProps {
  messages: ChatMessage[]
  onSend: (message: string) => void
  playerName: string
}

export default function ChatPanel({ messages, onSend, playerName }: ChatPanelProps) {
  const [input, setInput] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (!input.trim()) return
    onSend(input.trim())
    setInput('')
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        style={{
          position: 'fixed',
          bottom: '16px',
          right: '16px',
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #e94560, #c0392b)',
          color: '#fff',
          fontSize: '20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(233,69,96,0.4)',
          border: 'none',
          zIndex: 40,
        }}
      >
        💬
      </button>
    )
  }

  return (
    <div style={{
      position: 'fixed',
      bottom: '16px',
      right: '16px',
      width: '280px',
      height: '360px',
      background: 'linear-gradient(135deg, #1a1a2e, #16213e)',
      borderRadius: '12px',
      border: '1px solid rgba(255,255,255,0.1)',
      display: 'flex',
      flexDirection: 'column',
      boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
      zIndex: 40,
    }}>
      {/* 头部 */}
      <div style={{
        padding: '10px 14px',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <span style={{ fontSize: '14px', fontWeight: 600 }}>聊天</span>
        <button onClick={() => setIsOpen(false)} style={{
          background: 'none',
          color: '#778',
          fontSize: '16px',
          padding: '2px 6px',
        }}>
          ✕
        </button>
      </div>

      {/* 消息列表 */}
      <div style={{
        flex: 1,
        overflow: 'auto',
        padding: '8px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
      }}>
        {messages.map((msg, i) => (
          <div key={i} style={{
            fontSize: '12px',
            lineHeight: '1.5',
          }}>
            <span style={{
              fontWeight: 600,
              color: msg.sender === playerName ? '#e94560' : '#3498db',
            }}>
              {msg.sender}
            </span>
            ：{msg.message}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* 输入框 */}
      <div style={{
        padding: '8px',
        borderTop: '1px solid rgba(255,255,255,0.1)',
        display: 'flex',
        gap: '6px',
      }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          placeholder="输入消息..."
          maxLength={100}
          style={{
            flex: 1,
            padding: '6px 10px',
            borderRadius: '6px',
            background: 'rgba(255,255,255,0.08)',
            color: '#fff',
            fontSize: '12px',
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        />
        <button onClick={handleSend} style={{
          padding: '6px 10px',
          borderRadius: '6px',
          background: 'linear-gradient(135deg, #e94560, #c0392b)',
          color: '#fff',
          fontSize: '12px',
          border: 'none',
        }}>
          发送
        </button>
      </div>
    </div>
  )
}
