import React from 'react'
import { useTranslation } from 'react-i18next'
import { TimeSignature } from '../types/metronome.types'
import './SettingsModal.css'
import './TimeSignatureModal.css'

interface TimeSignatureModalProps {
  isOpen: boolean
  current: TimeSignature
  onSelect: (signature: TimeSignature) => void
  onClose: () => void
}

const QUARTER_SIGNATURES: TimeSignature[] = [
  { numerator: 2, denominator: 4 },
  { numerator: 3, denominator: 4 },
  { numerator: 4, denominator: 4 },
  { numerator: 5, denominator: 4 },
  { numerator: 6, denominator: 4 },
  { numerator: 9, denominator: 4 }
]

const EIGHTH_SIGNATURES: TimeSignature[] = [
  { numerator: 6, denominator: 8 },
  { numerator: 7, denominator: 8 },
  { numerator: 9, denominator: 8 },
  { numerator: 11, denominator: 8 },
  { numerator: 12, denominator: 8 },
  { numerator: 15, denominator: 8 }
]

export const TimeSignatureModal: React.FC<TimeSignatureModalProps> = ({
  isOpen,
  current,
  onSelect,
  onClose
}) => {
  const { t } = useTranslation()

  if (!isOpen) return null

  const renderGroup = (title: string, items: TimeSignature[]): React.JSX.Element => (
    <div className="ts-section">
      <div className="ts-section-title">{title}</div>
      <div className="ts-grid">
        {items.map((sig) => {
          const isSelected =
            sig.numerator === current.numerator && sig.denominator === current.denominator
          return (
            <button
              key={`${sig.numerator}/${sig.denominator}`}
              type="button"
              className={`ts-option-btn ${isSelected ? 'selected' : ''}`}
              onClick={() => {
                onSelect(sig)
                onClose()
              }}
            >
              {sig.numerator}/{sig.denominator}
            </button>
          )
        })}
      </div>
    </div>
  )

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet-content" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <div className="sheet-header">
          <h3>{t('timeSignature')}</h3>
          <button
            type="button"
            className="sheet-close-btn"
            onClick={onClose}
            aria-label={t('ok')}
          >
            &times;
          </button>
        </div>

        {renderGroup(t('simpleMeters'), QUARTER_SIGNATURES)}
        {renderGroup(t('compoundMeters'), EIGHTH_SIGNATURES)}
      </div>
    </div>
  )
}
