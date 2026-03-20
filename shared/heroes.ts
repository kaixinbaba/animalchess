import type { ActiveEffect, DoubleMovePending, GameState, HeroDefinition, HeroId, ProtectionEffect } from './types'
import { getPieceById } from './rules'

export const HERO_DEFINITIONS: Record<HeroId, HeroDefinition> = {
  forest_sage: {
    id: 'forest_sage',
    name: '森林贤者',
    title: '防守型',
    description: '自然之力守护弱小，在己方领地中赋予小动物更强的力量。',
    passiveDescription: '鼠、猫、狗、狼在己方半场时等级 +1',
    activeDescription: '「自然庇护」选一个己方棋子，2回合内不能被吃（可正常移动和吃子）',
    activeCooldown: 5,
  },
  jungle_hunter: {
    id: 'jungle_hunter',
    name: '丛林猎手',
    title: '进攻型',
    description: '猎杀本能驱使强者在敌方领地中更加凶猛。',
    passiveDescription: '象、狮、虎、豹在对方半场时等级 +1',
    activeDescription: '「猎杀本能」选一个己方棋子，本回合可移动两次（每次可吃子）',
    activeCooldown: 5,
  },
}

export function canUseAbility(state: GameState, side: 'red' | 'blue'): boolean {
  const player = state.players[side]
  if (!player.hero) return false
  if (player.hero.activeCooldownRemaining > 0) return false
  if (player.hero.activeUsedThisTurn) return false
  if (state.currentTurn !== side) return false
  return true
}

export function useAbility(
  state: GameState,
  side: 'red' | 'blue',
  targetPieceId: string
): GameState | null {
  if (!canUseAbility(state, side)) return null

  const player = state.players[side]
  if (!player.hero) return null

  const piece = getPieceById(state.pieces, targetPieceId)
  if (!piece || piece.side !== side || !piece.isAlive) return null

  const newState = structuredClone(state)
  const newPlayer = newState.players[side]

  if (player.hero.heroId === 'forest_sage') {
    // 自然庇护：2回合保护
    const effect: ProtectionEffect = {
      type: 'protection',
      pieceId: targetPieceId,
      turnsRemaining: 2,
    }
    newState.activeEffects.push(effect)
  } else if (player.hero.heroId === 'jungle_hunter') {
    // 猎杀本能：本回合可双移
    const effect: DoubleMovePending = {
      type: 'double_move',
      pieceId: targetPieceId,
      movesRemaining: 2,
    }
    newState.activeEffects.push(effect)
  }

  newPlayer.hero!.activeCooldownRemaining = HERO_DEFINITIONS[player.hero.heroId].activeCooldown
  newPlayer.hero!.activeUsedThisTurn = true

  return newState
}

export function hasDoubleMove(state: GameState, pieceId: string): DoubleMovePending | undefined {
  return state.activeEffects.find(
    e => e.type === 'double_move' && e.pieceId === pieceId && e.movesRemaining > 0
  ) as DoubleMovePending | undefined
}

export function consumeDoubleMove(state: GameState, pieceId: string): GameState {
  const newState = structuredClone(state)
  const effect = newState.activeEffects.find(
    e => e.type === 'double_move' && e.pieceId === pieceId
  ) as DoubleMovePending | undefined

  if (effect) {
    effect.movesRemaining -= 1
  }

  return newState
}
