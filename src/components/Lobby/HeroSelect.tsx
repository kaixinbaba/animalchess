import { useState } from 'react'
import type { HeroId, Side } from '@shared/types'
import { HERO_DEFINITIONS } from '@shared/heroes'

interface HeroSelectProps {
  mode: 'local' | 'online'
  onConfirm: (redHero: HeroId, blueHero: HeroId) => void
  onBack: () => void
}

function HeroCard({ heroId, selected, onClick }: {
  heroId: HeroId
  selected: boolean
  onClick: () => void
}) {
  const hero = HERO_DEFINITIONS[heroId]
  const isForest = heroId === 'forest_sage'

  return (
    <div
      onClick={onClick}
      style={{
        padding: '16px',
        borderRadius: '12px',
        background: selected
          ? `linear-gradient(135deg, ${isForest ? 'rgba(46,204,113,0.3)' : 'rgba(230,126,34,0.3)'}, rgba(0,0,0,0.2))`
          : 'rgba(255,255,255,0.05)',
        border: selected
          ? `2px solid ${isForest ? '#2ecc71' : '#e67e22'}`
          : '2px solid rgba(255,255,255,0.1)',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        flex: 1,
        minWidth: '220px',
        maxWidth: '300px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
        <span style={{ fontSize: '32px' }}>{isForest ? '🌿' : '🐾'}</span>
        <div>
          <div style={{ fontSize: '18px', fontWeight: 700, fontFamily: "'Noto Serif SC', serif" }}>
            {hero.name}
          </div>
          <div style={{
            fontSize: '12px',
            color: isForest ? '#2ecc71' : '#e67e22',
            fontWeight: 600,
          }}>
            {hero.title}
          </div>
        </div>
      </div>
      <p style={{ fontSize: '12px', color: '#aab', lineHeight: '1.6', marginBottom: '10px' }}>
        {hero.description}
      </p>
      <div style={{ fontSize: '12px', lineHeight: '1.6' }}>
        <div style={{ marginBottom: '4px' }}>
          <span style={{ color: '#3498db' }}>被动</span>：{hero.passiveDescription}
        </div>
        <div>
          <span style={{ color: '#e94560' }}>主动</span>：{hero.activeDescription}
          <span style={{ color: '#778', marginLeft: '4px' }}>CD: {hero.activeCooldown}回合</span>
        </div>
      </div>
    </div>
  )
}

export default function HeroSelect({ mode, onConfirm, onBack }: HeroSelectProps) {
  const [selectingFor, setSelectingFor] = useState<Side>('red')
  const [redHero, setRedHero] = useState<HeroId | null>(null)
  const [blueHero, setBlueHero] = useState<HeroId | null>(null)

  const heroes: HeroId[] = ['forest_sage', 'jungle_hunter']

  const handleSelect = (heroId: HeroId) => {
    if (selectingFor === 'red') {
      setRedHero(heroId)
    } else {
      setBlueHero(heroId)
    }
  }

  const currentSelection = selectingFor === 'red' ? redHero : blueHero

  const handleNext = () => {
    if (selectingFor === 'red' && redHero) {
      setSelectingFor('blue')
    } else if (selectingFor === 'blue' && blueHero && redHero) {
      onConfirm(redHero, blueHero)
    }
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '24px',
      padding: '32px',
      maxWidth: '700px',
      width: '100%',
    }}>
      <h1 style={{
        fontSize: '28px',
        fontWeight: 700,
        fontFamily: "'Noto Serif SC', serif",
        background: 'linear-gradient(135deg, #ffd700, #e94560)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      }}>
        选择英雄
      </h1>

      <div style={{
        fontSize: '16px',
        color: selectingFor === 'red' ? '#e74c3c' : '#3498db',
        fontWeight: 600,
      }}>
        {selectingFor === 'red' ? '红方' : '蓝方'}选择英雄
      </div>

      <div style={{
        display: 'flex',
        gap: '16px',
        flexWrap: 'wrap',
        justifyContent: 'center',
      }}>
        {heroes.map(heroId => (
          <HeroCard
            key={heroId}
            heroId={heroId}
            selected={currentSelection === heroId}
            onClick={() => handleSelect(heroId)}
          />
        ))}
      </div>

      <div style={{ display: 'flex', gap: '12px' }}>
        <button onClick={onBack} style={{
          padding: '10px 24px',
          borderRadius: '8px',
          background: 'rgba(255,255,255,0.1)',
          color: '#fff',
          fontSize: '14px',
          border: '1px solid rgba(255,255,255,0.2)',
        }}>
          返回
        </button>
        <button
          onClick={handleNext}
          disabled={!currentSelection}
          style={{
            padding: '10px 24px',
            borderRadius: '8px',
            background: currentSelection
              ? 'linear-gradient(135deg, #e94560, #c0392b)'
              : 'rgba(255,255,255,0.1)',
            color: currentSelection ? '#fff' : 'rgba(255,255,255,0.3)',
            fontSize: '14px',
            fontWeight: 600,
            cursor: currentSelection ? 'pointer' : 'not-allowed',
          }}
        >
          {selectingFor === 'red' ? '下一步' : '开始游戏'}
        </button>
      </div>
    </div>
  )
}
