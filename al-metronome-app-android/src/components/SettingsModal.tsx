import React from 'react'
import { useTranslation } from 'react-i18next'
import './SettingsModal.css'
import { SoundType } from '../types/metronome.types'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
  volume: number
  onVolumeChange: (vol: number) => void
  soundType: SoundType
  onSoundChange: (type: SoundType) => void
  countInEnabled: boolean
  onCountInChange: (enabled: boolean) => void
  keepScreenOn: boolean
  onKeepScreenOnChange: (enabled: boolean) => void
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  volume,
  onVolumeChange,
  soundType,
  onSoundChange,
  countInEnabled,
  onCountInChange,
  keepScreenOn,
  onKeepScreenOnChange
}) => {
  const { t } = useTranslation()

  if (!isOpen) return null

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet-content" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <div className="sheet-header">
          <h3>{t('settingsTitle')}</h3>
          <button
            type="button"
            className="sheet-close-btn"
            onClick={onClose}
            aria-label={t('ok')}
          >
            &times;
          </button>
        </div>

        <div className="control-group">
          <label className="group-title">
            {t('generalVolume')}: {volume}%
          </label>
          <input
            type="range"
            min="0"
            max="100"
            value={volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
          />
        </div>

        <div className="control-group">
          <label className="group-title">{t('metronomeSound')}</label>
          <select value={soundType} onChange={(e) => onSoundChange(e.target.value as SoundType)}>
            <option value="WAV">{t('soundWav')}</option>
            <option value="DIGITAL">{t('soundDigital')}</option>
            <option value="MECHANICAL">{t('soundMechanical')}</option>
            <option value="BEEP">{t('soundBeep')}</option>
          </select>
        </div>

        <div className="control-group divider-top">
          <label className="toggle-row">
            <div className="toggle-text">
              <span className="toggle-title">{t('enableCountIn')}</span>
              <span className="toggle-desc">{t('countInDescription')}</span>
            </div>
            <input
              type="checkbox"
              className="switch-input"
              checked={countInEnabled}
              onChange={(e) => onCountInChange(e.target.checked)}
            />
          </label>

          <label className="toggle-row">
            <div className="toggle-text">
              <span className="toggle-title">{t('keepScreenOn')}</span>
              <span className="toggle-desc">{t('keepScreenOnDescription')}</span>
            </div>
            <input
              type="checkbox"
              className="switch-input"
              checked={keepScreenOn}
              onChange={(e) => onKeepScreenOnChange(e.target.checked)}
            />
          </label>
        </div>

        <div className="control-group divider-top dev-footer">
          <label className="group-title">{t('development')}</label>
          <a href="mailto:contato@alexandrelima.dev">Alexandre Silva Lima</a>
          <label className="group-title">{t('version')}</label>
          <p>v{__APP_VERSION__}</p>
        </div>
      </div>
    </div>
  )
}
