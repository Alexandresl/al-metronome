import React, { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import './TrainerForms.css'
import { SpeedTrainerConfig } from '../types/metronome.types'

interface SpeedTrainerFormProps {
  onStartTrainer: (config: SpeedTrainerConfig) => void
  onInvalidRange: () => void
  isRunning: boolean
}

const getSavedValue = (key: string, defaultValue: number): number => {
  const saved = localStorage.getItem(key)
  return saved ? Number(saved) : defaultValue
}

export const SpeedTrainerForm: React.FC<SpeedTrainerFormProps> = ({
  onStartTrainer,
  onInvalidRange,
  isRunning
}) => {
  const { t } = useTranslation()

  const [startBpm, setStartBpm] = useState(() => getSavedValue('trainer_startBpm', 60))
  const [endBpm, setEndBpm] = useState(() => getSavedValue('trainer_endBpm', 120))
  const [increment, setIncrement] = useState(() => getSavedValue('trainer_increment', 5))
  const [bars, setBars] = useState(() => getSavedValue('trainer_bars', 2))

  useEffect(() => {
    localStorage.setItem('trainer_startBpm', String(startBpm))
    localStorage.setItem('trainer_endBpm', String(endBpm))
    localStorage.setItem('trainer_increment', String(increment))
    localStorage.setItem('trainer_bars', String(bars))
  }, [startBpm, endBpm, increment, bars])

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault()

    if (startBpm >= endBpm) {
      onInvalidRange()
      return
    }

    onStartTrainer({
      startBpm,
      endBpm,
      bpmIncrement: increment,
      barsInterval: bars,
      isEnabled: true
    })
  }

  return (
    <div className="trainer-container">
      <form onSubmit={handleSubmit}>
        <div className="trainer-grid">
          <div className="input-group">
            <label>{t('startBpm')}</label>
            <input
              type="number"
              inputMode="numeric"
              value={startBpm}
              onChange={(e) => setStartBpm(Number(e.target.value))}
              min="20"
              max="300"
            />
          </div>

          <div className="input-group">
            <label>{t('targetBpm')}</label>
            <input
              type="number"
              inputMode="numeric"
              value={endBpm}
              onChange={(e) => setEndBpm(Number(e.target.value))}
              min="20"
              max="300"
            />
          </div>

          <div className="input-group">
            <label>{t('incrementBpm')}</label>
            <input
              type="number"
              inputMode="numeric"
              value={increment}
              onChange={(e) => setIncrement(Number(e.target.value))}
              min="1"
              max="50"
            />
          </div>

          <div className="input-group">
            <label>{t('everyBars')}</label>
            <input
              type="number"
              inputMode="numeric"
              value={bars}
              onChange={(e) => setBars(Number(e.target.value))}
              min="1"
              max="100"
            />
          </div>
        </div>

        <button type="submit" className="action-btn" disabled={isRunning}>
          {isRunning ? t('trainingInProgress') : t('startTraining')}
        </button>
      </form>
    </div>
  )
}
