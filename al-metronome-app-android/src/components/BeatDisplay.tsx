import React from 'react'
import { useTranslation } from 'react-i18next'
import { BeatStep } from '../types/metronome.types'
import './BeatDisplay.css'

interface BeatDisplayProps {
  steps: BeatStep[]
  currentStepIndex: number
  onBeatClick: (index: number) => void
}

export const BeatDisplay: React.FC<BeatDisplayProps> = ({
  steps,
  currentStepIndex,
  onBeatClick
}) => {
  const { t } = useTranslation()
  const isCompact = steps.length > 6

  return (
    <div className="beat-display-wrapper">
      <div className="beat-display-grid">
        {steps.map((beat, index) => {
          const isActive = index === currentStepIndex
          const typeClass = `type-${beat.type.toLowerCase()}`
          const activeClass = isActive ? 'active' : ''
          const compactClass = isCompact ? 'compact' : ''

          return (
            <button
              key={index}
              type="button"
              className={`beat-box ${compactClass} ${typeClass} ${activeClass}`}
              onClick={() => onBeatClick(index)}
              aria-label={`Tempo ${index + 1}: ${beat.type}`}
            >
              <span className="beat-number">{index + 1}</span>
              {beat.type === 'MUTE' && <span className="beat-mute-icon">✕</span>}
            </button>
          )
        })}
      </div>
      <div className="beat-hint">{t('tapBeatHint')}</div>
    </div>
  )
}
