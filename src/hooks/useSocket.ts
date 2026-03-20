import { useEffect, useCallback, useState } from 'react'
import { socket } from '../socket'
import type { GameState, Side, HeroId, ChatMessage, GameAction } from '@shared/types'

interface UseSocketReturn {
  connected: boolean
  roomCode: string | null
  side: Side | null
  opponentName: string | null
  opponentReady: boolean
  gameState: GameState | null
  chatMessages: ChatMessage[]
  error: string | null
  createRoom: (name: string) => void
  joinRoom: (code: string, name: string) => void
  leaveRoom: () => void
  selectHero: (heroId: HeroId) => void
  readyUp: () => void
  sendMove: (pieceId: string, from: { row: number; col: number }, to: { row: number; col: number }) => void
  sendAbility: (targetPieceId: string) => void
  surrender: () => void
  sendChat: (message: string) => void
  clearError: () => void
}

export function useSocket(): UseSocketReturn {
  const [connected, setConnected] = useState(false)
  const [roomCode, setRoomCode] = useState<string | null>(null)
  const [side, setSide] = useState<Side | null>(null)
  const [opponentName, setOpponentName] = useState<string | null>(null)
  const [opponentReady, setOpponentReady] = useState(false)
  const [gameState, setGameState] = useState<GameState | null>(null)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    socket.connect()

    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))

    socket.on('room:created', (data) => {
      setRoomCode(data.roomCode)
      setSide(data.side)
      setError(null)
    })

    socket.on('room:joined', (data) => {
      setRoomCode(data.roomCode)
      setSide(data.side)
      setError(null)
    })

    socket.on('room:opponent-joined', (data) => {
      setOpponentName(data.opponentName)
    })

    socket.on('room:opponent-left', () => {
      setOpponentName(null)
      setOpponentReady(false)
    })

    socket.on('room:error', (data) => {
      setError(data.message)
    })

    socket.on('hero:opponent-ready', () => {
      setOpponentReady(true)
    })

    socket.on('hero:both-ready', () => {
      // Game will start via game:start event
    })

    socket.on('game:start', (data) => {
      setGameState(data.state)
    })

    socket.on('game:state-update', (data) => {
      setGameState(data.state)
    })

    socket.on('game:over', (data) => {
      setGameState(prev => prev ? {
        ...prev,
        phase: 'finished',
        winner: data.winner,
        winReason: data.reason,
      } : null)
    })

    socket.on('chat:message', (data) => {
      setChatMessages(prev => [...prev, data])
    })

    return () => {
      socket.removeAllListeners()
      socket.disconnect()
    }
  }, [])

  const createRoom = useCallback((name: string) => {
    socket.emit('room:create', { playerName: name })
  }, [])

  const joinRoom = useCallback((code: string, name: string) => {
    socket.emit('room:join', { roomCode: code, playerName: name })
  }, [])

  const leaveRoom = useCallback(() => {
    socket.emit('room:leave')
    setRoomCode(null)
    setSide(null)
    setOpponentName(null)
    setOpponentReady(false)
    setGameState(null)
    setChatMessages([])
  }, [])

  const selectHero = useCallback((heroId: HeroId) => {
    socket.emit('hero:select', { heroId })
  }, [])

  const readyUp = useCallback(() => {
    socket.emit('hero:ready')
  }, [])

  const sendMove = useCallback((pieceId: string, from: { row: number; col: number }, to: { row: number; col: number }) => {
    socket.emit('game:move', { pieceId, from, to })
  }, [])

  const sendAbility = useCallback((targetPieceId: string) => {
    socket.emit('game:ability', { targetPieceId })
  }, [])

  const surrender = useCallback(() => {
    socket.emit('game:surrender')
  }, [])

  const sendChat = useCallback((message: string) => {
    socket.emit('chat:send', { message })
  }, [])

  const clearError = useCallback(() => setError(null), [])

  return {
    connected, roomCode, side, opponentName, opponentReady,
    gameState, chatMessages, error,
    createRoom, joinRoom, leaveRoom, selectHero, readyUp,
    sendMove, sendAbility, surrender, sendChat, clearError,
  }
}
