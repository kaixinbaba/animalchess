import type { ServerRoom, PlayerConnection } from './types'
import type { HeroId, Side } from '../shared/types'
import { generateRoomCode } from '../shared/constants'

const rooms = new Map<string, ServerRoom>()
const socketToRoom = new Map<string, string>()

export function createRoom(socketId: string, playerName: string): ServerRoom {
  let code: string
  do {
    code = generateRoomCode()
  } while (rooms.has(code))

  const room: ServerRoom = {
    code,
    players: {
      red: { socketId, name: playerName, side: 'red' },
    },
    heroSelections: {},
    gameState: null,
    chatHistory: [],
  }

  rooms.set(code, room)
  socketToRoom.set(socketId, code)
  return room
}

export function joinRoom(code: string, socketId: string, playerName: string): { room: ServerRoom; side: Side } | { error: string } {
  const room = rooms.get(code)
  if (!room) return { error: '房间不存在' }
  if (room.players.red && room.players.blue) return { error: '房间已满' }

  const side: Side = room.players.red ? 'blue' : 'red'
  room.players[side] = { socketId, name: playerName, side }
  socketToRoom.set(socketId, code)

  return { room, side }
}

export function leaveRoom(socketId: string): { room: ServerRoom; side: Side } | null {
  const code = socketToRoom.get(socketId)
  if (!code) return null

  const room = rooms.get(code)
  if (!room) return null

  socketToRoom.delete(socketId)

  let side: Side | null = null
  if (room.players.red?.socketId === socketId) {
    side = 'red'
    room.players.red = undefined
  } else if (room.players.blue?.socketId === socketId) {
    side = 'blue'
    room.players.blue = undefined
  }

  if (!side) return null

  // 清除英雄选择
  room.heroSelections[side] = undefined

  // 如果房间空了就删除
  if (!room.players.red && !room.players.blue) {
    rooms.delete(code)
  }

  return { room, side }
}

export function getRoom(code: string): ServerRoom | undefined {
  return rooms.get(code)
}

export function getRoomBySocket(socketId: string): ServerRoom | undefined {
  const code = socketToRoom.get(socketId)
  if (!code) return undefined
  return rooms.get(code)
}

export function getPlayerSide(room: ServerRoom, socketId: string): Side | null {
  if (room.players.red?.socketId === socketId) return 'red'
  if (room.players.blue?.socketId === socketId) return 'blue'
  return null
}

export function getOpponentSocketId(room: ServerRoom, side: Side): string | undefined {
  const opponentSide = side === 'red' ? 'blue' : 'red'
  return room.players[opponentSide]?.socketId
}

export function setHeroSelection(room: ServerRoom, side: Side, heroId: HeroId): void {
  room.heroSelections[side] = { heroId, ready: false }
}

export function setHeroReady(room: ServerRoom, side: Side): boolean {
  const selection = room.heroSelections[side]
  if (!selection) return false
  selection.ready = true

  // 检查双方是否都准备好了
  return !!room.heroSelections.red?.ready && !!room.heroSelections.blue?.ready
}

export function deleteRoom(code: string): void {
  const room = rooms.get(code)
  if (!room) return

  if (room.players.red) socketToRoom.delete(room.players.red.socketId)
  if (room.players.blue) socketToRoom.delete(room.players.blue.socketId)
  rooms.delete(code)
}
