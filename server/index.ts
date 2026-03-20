import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import type { ClientEvents, ServerEvents } from '../shared/types'
import {
  createRoom, joinRoom, leaveRoom, getRoomBySocket, getPlayerSide,
  getOpponentSocketId, setHeroSelection, setHeroReady,
} from './room-manager'
import { createGameState, processMove, processAbility, processSurrender } from './game-manager'

const app = express()
const httpServer = createServer(app)
const io = new Server<ClientEvents, ServerEvents>(httpServer, {
  cors: {
    origin: ['http://localhost:5173', 'http://localhost:4173'],
    methods: ['GET', 'POST'],
  },
})

io.on('connection', (socket) => {
  console.log(`[连接] ${socket.id}`)

  // 创建房间
  socket.on('room:create', ({ playerName }) => {
    const room = createRoom(socket.id, playerName)
    socket.join(room.code)
    socket.emit('room:created', { roomCode: room.code, side: 'red' })
    console.log(`[房间] ${playerName} 创建了 ${room.code}`)
  })

  // 加入房间
  socket.on('room:join', ({ roomCode, playerName }) => {
    const result = joinRoom(roomCode, socket.id, playerName)
    if ('error' in result) {
      socket.emit('room:error', { message: result.error })
      return
    }

    const { room, side } = result
    socket.join(room.code)
    socket.emit('room:joined', { roomCode: room.code, side })

    // 通知对手
    const opponentId = getOpponentSocketId(room, side)
    if (opponentId) {
      io.to(opponentId).emit('room:opponent-joined', { opponentName: playerName })
    }

    console.log(`[房间] ${playerName} 加入了 ${room.code} 作为 ${side}`)
  })

  // 离开房间
  socket.on('room:leave', () => {
    handleLeave(socket.id)
  })

  // 选择英雄
  socket.on('hero:select', ({ heroId }) => {
    const room = getRoomBySocket(socket.id)
    if (!room) return

    const side = getPlayerSide(room, socket.id)
    if (!side) return

    setHeroSelection(room, side, heroId)
  })

  // 准备
  socket.on('hero:ready', () => {
    const room = getRoomBySocket(socket.id)
    if (!room) return

    const side = getPlayerSide(room, socket.id)
    if (!side) return

    const bothReady = setHeroReady(room, side)

    // 通知对手已准备
    const opponentId = getOpponentSocketId(room, side)
    if (opponentId) {
      io.to(opponentId).emit('hero:opponent-ready')
    }

    if (bothReady) {
      // 双方都准备好了，开始游戏
      const gameState = createGameState(room)
      room.gameState = gameState

      // 通知双方对手英雄
      if (room.players.red && room.heroSelections.blue) {
        io.to(room.players.red.socketId).emit('hero:both-ready', {
          opponentHeroId: room.heroSelections.blue.heroId,
        })
      }
      if (room.players.blue && room.heroSelections.red) {
        io.to(room.players.blue.socketId).emit('hero:both-ready', {
          opponentHeroId: room.heroSelections.red.heroId,
        })
      }

      // 发送游戏开始
      io.to(room.code).emit('game:start', { state: gameState })
      console.log(`[游戏] 房间 ${room.code} 游戏开始`)
    }
  })

  // 移动棋子
  socket.on('game:move', ({ pieceId, from, to }) => {
    const room = getRoomBySocket(socket.id)
    if (!room?.gameState) return

    const side = getPlayerSide(room, socket.id)
    if (!side) return

    const { newState, valid, reason } = processMove(room.gameState, side, pieceId, from, to)
    if (!valid) {
      socket.emit('room:error', { message: reason || '无效移动' })
      return
    }

    room.gameState = newState
    io.to(room.code).emit('game:state-update', {
      state: newState,
      lastAction: newState.lastAction!,
    })

    if (newState.phase === 'finished' && newState.winner) {
      io.to(room.code).emit('game:over', {
        winner: newState.winner,
        reason: newState.winReason || '',
      })
    }
  })

  // 使用技能
  socket.on('game:ability', ({ targetPieceId }) => {
    const room = getRoomBySocket(socket.id)
    if (!room?.gameState) return

    const side = getPlayerSide(room, socket.id)
    if (!side) return

    const { newState, valid, reason } = processAbility(room.gameState, side, targetPieceId)
    if (!valid) {
      socket.emit('room:error', { message: reason || '技能使用失败' })
      return
    }

    room.gameState = newState
    io.to(room.code).emit('game:state-update', {
      state: newState,
      lastAction: { type: 'ability', heroId: newState.players[side].hero!.heroId, targetPieceId },
    })
  })

  // 投降
  socket.on('game:surrender', () => {
    const room = getRoomBySocket(socket.id)
    if (!room?.gameState) return

    const side = getPlayerSide(room, socket.id)
    if (!side) return

    const newState = processSurrender(room.gameState, side)
    room.gameState = newState

    io.to(room.code).emit('game:state-update', {
      state: newState,
      lastAction: newState.lastAction!,
    })
    io.to(room.code).emit('game:over', {
      winner: newState.winner!,
      reason: newState.winReason || '',
    })
  })

  // 聊天
  socket.on('chat:send', ({ message }) => {
    const room = getRoomBySocket(socket.id)
    if (!room) return

    const side = getPlayerSide(room, socket.id)
    if (!side) return

    const sender = room.players[side]?.name || '未知'
    const chatMsg = { sender, message, timestamp: Date.now() }
    room.chatHistory.push(chatMsg)

    io.to(room.code).emit('chat:message', chatMsg)
  })

  // 断开连接
  socket.on('disconnect', () => {
    console.log(`[断开] ${socket.id}`)
    handleLeave(socket.id)
  })

  function handleLeave(socketId: string) {
    const result = leaveRoom(socketId)
    if (!result) return

    const { room, side } = result
    const opponentId = getOpponentSocketId(room, side === 'red' ? 'blue' : 'red')
    if (opponentId) {
      io.to(opponentId).emit('room:opponent-left')
    }
  }
})

const PORT = process.env.PORT || 3001
httpServer.listen(PORT, () => {
  console.log(`[服务器] 运行在 http://localhost:${PORT}`)
})
