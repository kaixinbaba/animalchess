import type { AnimalType, Board, Cell, CellType, Piece, Position, Side } from './types'

export const BOARD_ROWS = 9
export const BOARD_COLS = 7

// 动物等级（基础）
export const ANIMAL_RANK: Record<AnimalType, number> = {
  rat: 1,
  cat: 2,
  dog: 3,
  wolf: 4,
  leopard: 5,
  tiger: 6,
  lion: 7,
  elephant: 8,
}

// 动物中文名
export const ANIMAL_NAMES: Record<AnimalType, string> = {
  rat: '鼠',
  cat: '猫',
  dog: '狗',
  wolf: '狼',
  leopard: '豹',
  tiger: '虎',
  lion: '狮',
  elephant: '象',
}

// 阵营颜色名
export const SIDE_NAMES: Record<Side, string> = {
  red: '红方',
  blue: '蓝方',
}

// 水域位置
export const WATER_POSITIONS: Position[] = [
  { row: 3, col: 1 }, { row: 3, col: 2 }, { row: 3, col: 4 }, { row: 3, col: 5 },
  { row: 4, col: 1 }, { row: 4, col: 2 }, { row: 4, col: 4 }, { row: 4, col: 5 },
  { row: 5, col: 1 }, { row: 5, col: 2 }, { row: 5, col: 4 }, { row: 5, col: 5 },
]

// 陷阱位置
export const TRAP_POSITIONS: { position: Position; owner: Side }[] = [
  { position: { row: 0, col: 2 }, owner: 'blue' },
  { position: { row: 0, col: 4 }, owner: 'blue' },
  { position: { row: 1, col: 3 }, owner: 'blue' },
  { position: { row: 7, col: 3 }, owner: 'red' },
  { position: { row: 8, col: 2 }, owner: 'red' },
  { position: { row: 8, col: 4 }, owner: 'red' },
]

// 兽穴位置
export const DEN_POSITIONS: { position: Position; owner: Side }[] = [
  { position: { row: 0, col: 3 }, owner: 'blue' },
  { position: { row: 8, col: 3 }, owner: 'red' },
]

// 创建空棋盘
export function createBoard(): Board {
  const board: Board = []

  for (let row = 0; row < BOARD_ROWS; row++) {
    const boardRow: Cell[] = []
    for (let col = 0; col < BOARD_COLS; col++) {
      boardRow.push({ type: 'land' })
    }
    board.push(boardRow)
  }

  // 设置水域
  for (const pos of WATER_POSITIONS) {
    board[pos.row][pos.col] = { type: 'water' }
  }

  // 设置陷阱
  for (const trap of TRAP_POSITIONS) {
    board[trap.position.row][trap.position.col] = { type: 'trap', owner: trap.owner }
  }

  // 设置兽穴
  for (const den of DEN_POSITIONS) {
    board[den.position.row][den.position.col] = { type: 'den', owner: den.owner }
  }

  return board
}

// 初始棋子位置
interface PieceInit {
  animal: AnimalType
  position: Position
}

const BLUE_PIECES: PieceInit[] = [
  { animal: 'tiger',    position: { row: 0, col: 0 } },
  { animal: 'lion',     position: { row: 0, col: 6 } },
  { animal: 'cat',      position: { row: 1, col: 1 } },
  { animal: 'dog',      position: { row: 1, col: 5 } },
  { animal: 'elephant', position: { row: 2, col: 0 } },
  { animal: 'wolf',     position: { row: 2, col: 2 } },
  { animal: 'leopard',  position: { row: 2, col: 4 } },
  { animal: 'rat',      position: { row: 2, col: 6 } },
]

const RED_PIECES: PieceInit[] = [
  { animal: 'rat',      position: { row: 6, col: 0 } },
  { animal: 'leopard',  position: { row: 6, col: 2 } },
  { animal: 'wolf',     position: { row: 6, col: 4 } },
  { animal: 'elephant', position: { row: 6, col: 6 } },
  { animal: 'dog',      position: { row: 7, col: 1 } },
  { animal: 'cat',      position: { row: 7, col: 5 } },
  { animal: 'lion',     position: { row: 8, col: 0 } },
  { animal: 'tiger',    position: { row: 8, col: 6 } },
]

export function createInitialPieces(): Piece[] {
  const pieces: Piece[] = []

  for (const init of BLUE_PIECES) {
    pieces.push({
      id: `blue_${init.animal}`,
      animal: init.animal,
      side: 'blue',
      position: { ...init.position },
      isAlive: true,
    })
  }

  for (const init of RED_PIECES) {
    pieces.push({
      id: `red_${init.animal}`,
      animal: init.animal,
      side: 'red',
      position: { ...init.position },
      isAlive: true,
    })
  }

  return pieces
}

// 房间码字符集（排除易混淆字符）
export const ROOM_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const ROOM_CODE_LENGTH = 4

export function generateRoomCode(): string {
  let code = ''
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
    code += ROOM_CODE_CHARS[Math.floor(Math.random() * ROOM_CODE_CHARS.length)]
  }
  return code
}
