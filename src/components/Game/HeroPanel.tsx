import type { GameState, Side } from '@shared/types'
import { HERO_DEFINITIONS, canUseAbility } from '@shared/heroes'

interface HeroPanelProps {
  state: GameState
  side: Side
  isAbilityMode: boolean
  onActivateAbility: () => void
}

export default function HeroPanel({ state, side, isAbilityMode, onActivateAbility }: HeroPanelProps) {
  const player = state.players[side]
  if (!player.hero) return null

  const heroDef = HERO_DEFINITIONS[player.hero.heroId]
  const canUse = canUseAbility(state, side)
  const cd = player.hero.activeCooldownRemaining

  return (
    <div style={{
      padding: '12px',
      background: 'linear-gradient(135deg, rgba(15,52,96,0.8), rgba(26,26,46,0.8))',
      borderRadius: '10px',
      border: '1px solid rgba(255,255,255,0.1)',
      minWidth: '200px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <span style={{ fontSize: '18px' }}>
          {heroDef.id === 'forest_sage' ? '🌿' : '🐾'}
        </span>
        <div>
          <div style={{ fontSize: '14px', fontWeight: 700 }}>{heroDef.name}</div>
          <div style={{
            fontSize: '11px',
            color: heroDef.id === 'forest_sage' ? '#2ecc71' : '#e67e22',
          }}>
            {heroDef.title}
          </div>
        </div>
      </div>

      {/* 被动技能 */}
      <div style={{
        fontSize: '11px',
        color: 'var(--color-text-secondary)',
        marginBottom: '8px',
        lineHeight: '1.4',
      }}>
        <span style={{ color: '#3498db' }}>被动</span>：{heroDef.passiveDescription}
      </div>

      {/* 主动技能按钮 */}
      <button
        onClick={onActivateAbility}
        disabled={!canUse}
        style={{
          width: '100%',
          padding: '8px',
          borderRadius: '6px',
          background: isAbilityMode
            ? 'linear-gradient(135deg, #f39c12, #e67e22)'
            : canUse
              ? 'linear-gradient(135deg, #e94560, #c0392b)'
              : 'rgba(255,255,255,0.1)',
          color: canUse || isAbilityMode ? '#fff' : 'rgba(255,255,255,0.3)',
          fontSize: '12px',
          fontWeight: 600,
          cursor: canUse ? 'pointer' : 'not-allowed',
          border: isAbilityMode ? '2px solid #f39c12' : '1px solid rgba(255,255,255,0.1)',
          transition: 'all 0.2s ease',
          position: 'relative',
        }}
      >
        {isAbilityMode ? '选择目标棋子...' : heroDef.activeDescription.split('」')[0] + '」'}
        {cd > 0 && (
          <span style={{
            position: 'absolute',
            right: '6px',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'rgba(0,0,0,0.4)',
            padding: '2px 6px',
            borderRadius: '4px',
            fontSize: '10px',
          }}>
            CD: {cd}
          </span>
        )}
      </button>
    </div>
  )
}
