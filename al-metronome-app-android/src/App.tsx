import React, { useState, useEffect, useRef, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import './assets/main.css'
import { BeatDisplay } from './components/BeatDisplay'
import { SpeedTrainerForm } from './components/SpeedTrainerForm'
import { TimeTrainerForm } from './components/TimeTrainerForm'
import { SettingsModal } from './components/SettingsModal'
import { TimeSignatureModal } from './components/TimeSignatureModal'
import { AlertModal } from './components/AlertModal'
import { AppIcon } from './components/AppIcon'
import {
  AppAlertState,
  AppMode,
  BeatStep,
  BeatType,
  SoundType,
  SpeedTrainerConfig,
  TimeSignature,
  TimeTrainerConfig
} from './types/metronome.types'
import { MetronomeEngine } from './engine/MetronomeEngine'
import {
  registerAndroidBackHandler,
  setScreenKeepAwake,
  syncStatusBarTheme
} from './services/nativePlatform'
import {
  Play,
  Pause,
  Settings2,
  Gauge,
  Music,
  CheckCircle2,
  Moon,
  Sun,
  Timer,
  AlertCircle,
  Clock,
  Plus,
  Minus,
  XCircle,
  Globe,
  ChevronDown
} from 'lucide-react'

const clampBpm = (value: number, max = 300): number => {
  if (value < 20) return 20
  if (value > max) return max
  return value
}

function App(): React.JSX.Element {
  const { t, i18n } = useTranslation()

  const toggleLanguage = (): void => {
    const langs = ['pt', 'en', 'es']
    const currentIdx = langs.indexOf(i18n.language)
    const nextIdx = currentIdx === -1 ? 0 : (currentIdx + 1) % langs.length
    const nextLang = langs[nextIdx]
    void i18n.changeLanguage(nextLang)
    localStorage.setItem('app_language', nextLang)
  }

  // --- PERSISTÊNCIA ---
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('app_theme') === 'dark')
  const [countInEnabled, setCountInEnabled] = useState(() => {
    const saved = localStorage.getItem('app_countIn')
    return saved !== null ? saved === 'true' : true
  })
  const [keepScreenOn, setKeepScreenOn] = useState(() => {
    const saved = localStorage.getItem('app_keepScreenOn')
    return saved !== null ? saved === 'true' : true
  })

  // --- MODAIS E ALERTAS ---
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [timeSigModalOpen, setTimeSigModalOpen] = useState(false)
  const [alertState, setAlertState] = useState<AppAlertState | null>(null)

  // --- ESTADOS GERAIS ---
  const [mode, setMode] = useState<AppMode>('FREE')
  const [isPlaying, setIsPlaying] = useState(false)
  const [bpm, setBpm] = useState(120)
  const [currentBeat, setCurrentBeat] = useState<number>(-1)

  const [timeSignature, setTimeSignature] = useState<TimeSignature>(() => {
    const saved = localStorage.getItem('app_timeSignature')
    if (saved) {
      try {
        return JSON.parse(saved) as TimeSignature
      } catch (e) {
        console.error('Falha ao recuperar o compasso do cache, retornando fallback.', e)
      }
    }
    return { numerator: 4, denominator: 4 }
  })

  // --- ESTADOS DOS TREINOS ---
  const [elapsedTime, setElapsedTime] = useState(0)
  const [totalDuration, setTotalDuration] = useState(0)
  const [speedConfig, setSpeedConfig] = useState<SpeedTrainerConfig | null>(null)
  const [timeConfig, setTimeConfig] = useState<TimeTrainerConfig | null>(null)

  const barsCountedRef = useRef(0)
  const [barsDisplay, setBarsDisplay] = useState(0)
  const [isCountInPhase, setIsCountInPhase] = useState(false)

  // --- ÁUDIO ---
  const [volume, setVolume] = useState(() => {
    const saved = localStorage.getItem('app_volume')
    return saved ? Number(saved) : 80
  })

  const [soundType, setSoundType] = useState<SoundType>(() => {
    if (!localStorage.getItem('app_wav_migrated')) {
      localStorage.setItem('app_wav_migrated', 'true')
      return 'WAV'
    }
    const saved = localStorage.getItem('app_soundType')
    if (saved && ['DIGITAL', 'MECHANICAL', 'BEEP', 'WAV'].includes(saved)) {
      return saved as SoundType
    }
    return 'WAV'
  })

  const engineRef = useRef<MetronomeEngine | null>(null)

  const [steps, setSteps] = useState<BeatStep[]>(() =>
    Array.from({ length: timeSignature.numerator }).map((_, i) => ({
      index: i,
      type: i === 0 ? 'ACCENT' : ('NORMAL' as BeatType)
    }))
  )

  // --- AUXILIARES ---
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const calculateSpeedTrainerDuration = (
    config: SpeedTrainerConfig,
    stepsCount: number
  ): number => {
    let totalSeconds = 0
    let currentB = config.startBpm
    if (countInEnabled) totalSeconds += (60 / currentB) * stepsCount

    while (currentB <= config.endBpm) {
      const secondsPerBeat = 60 / currentB
      const secondsPerBar = secondsPerBeat * stepsCount
      totalSeconds += secondsPerBar * config.barsInterval
      if (currentB === config.endBpm) break
      currentB += config.bpmIncrement
      if (currentB > config.endBpm && currentB - config.bpmIncrement < config.endBpm) {
        currentB = config.endBpm
      }
    }
    return totalSeconds
  }

  // --- EFEITOS DE SISTEMA ---
  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add('dark-theme')
      localStorage.setItem('app_theme', 'dark')
    } else {
      document.body.classList.remove('dark-theme')
      localStorage.setItem('app_theme', 'light')
    }
    void syncStatusBarTheme(isDarkMode)
  }, [isDarkMode])

  useEffect(() => {
    localStorage.setItem('app_timeSignature', JSON.stringify(timeSignature))
  }, [timeSignature])

  useEffect(() => {
    localStorage.setItem('app_volume', String(volume))
    localStorage.setItem('app_soundType', soundType)
  }, [volume, soundType])

  useEffect(() => {
    localStorage.setItem('app_countIn', String(countInEnabled))
  }, [countInEnabled])

  useEffect(() => {
    localStorage.setItem('app_keepScreenOn', String(keepScreenOn))
  }, [keepScreenOn])

  useEffect(() => {
    void setScreenKeepAwake(isPlaying && keepScreenOn)
    return () => {
      void setScreenKeepAwake(false)
    }
  }, [isPlaying, keepScreenOn])

  useEffect(() => {
    return registerAndroidBackHandler(() => {
      if (alertState) {
        setAlertState(null)
        return true
      }
      if (timeSigModalOpen) {
        setTimeSigModalOpen(false)
        return true
      }
      if (settingsOpen) {
        setSettingsOpen(false)
        return true
      }
      return false
    })
  }, [alertState, timeSigModalOpen, settingsOpen])

  useEffect(() => {
    engineRef.current = new MetronomeEngine((beatIndex) => setCurrentBeat(beatIndex))
    engineRef.current.setVolume(volume)
    return () => {
      engineRef.current?.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setVolume(volume)
      engineRef.current.setSoundType(soundType)
      engineRef.current.setSteps(steps)
      engineRef.current.setBpm(bpm)
      engineRef.current.setTimeSignature(timeSignature)
    }
  }, [volume, soundType, steps, bpm, timeSignature])

  const handleTimeSignatureChange = useCallback(
    (signature: TimeSignature): void => {
      setTimeSignature(signature)
      setSteps((prevSteps) =>
        Array.from({ length: signature.numerator }).map((_, i) => {
          const existingStep = prevSteps.find((s) => s.index === i)
          if (existingStep) return existingStep
          return { index: i, type: i === 0 ? 'ACCENT' : ('NORMAL' as BeatType) }
        })
      )
      setCurrentBeat(-1)
    },
    []
  )

  // --- HANDLERS PRINCIPAIS ---
  const pauseAudio = useCallback(() => {
    engineRef.current?.stop()
    setIsPlaying(false)
    setCurrentBeat(-1)
  }, [])

  const fullStop = useCallback(() => {
    pauseAudio()
    setElapsedTime(0)
    setIsCountInPhase(false)
    barsCountedRef.current = 0
    setBarsDisplay(0)
  }, [pauseAudio])

  const togglePlay = useCallback(async (): Promise<void> => {
    if (!engineRef.current) return

    if (isPlaying) {
      pauseAudio()
    } else {
      if (mode === 'SPEED_TRAINER' && !speedConfig) return
      if (mode === 'TIME_TRAINER' && !timeConfig) return

      await engineRef.current.start()
      setIsPlaying(true)

      if (elapsedTime === 0 && mode !== 'FREE') {
        barsCountedRef.current = 0
        setBarsDisplay(0)
        setIsCountInPhase(countInEnabled)
      }
    }
  }, [isPlaying, mode, speedConfig, timeConfig, elapsedTime, countInEnabled, pauseAudio])

  // --- LÓGICA DE TREINOS ---
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined
    if (isPlaying) {
      interval = setInterval(() => {
        setElapsedTime((prev) => {
          const newTime = prev + 1

          if (mode === 'TIME_TRAINER' && !isCountInPhase && newTime >= totalDuration) {
            engineRef.current?.stop()
            setIsPlaying(false)
            setCurrentBeat(-1)

            setTimeout(() => {
              setAlertState({
                title: t('trainingFinishedTitle'),
                message: t('trainingFinished'),
                variant: 'success'
              })
              setTimeConfig(null)
              setElapsedTime(0)
              setIsCountInPhase(false)
            }, 100)

            return totalDuration
          }
          return newTime
        })
      }, 1000)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isPlaying, mode, totalDuration, isCountInPhase, t])

  useEffect(() => {
    if (isPlaying && mode === 'SPEED_TRAINER' && speedConfig) {
      if (currentBeat === 0) {
        barsCountedRef.current += 1

        if (isCountInPhase) {
          if (barsCountedRef.current > 1) {
            setIsCountInPhase(false)
            barsCountedRef.current = 1
            setBarsDisplay(1)
          } else {
            setBarsDisplay(0)
          }
          return
        }

        setBarsDisplay(barsCountedRef.current)

        if (barsCountedRef.current > speedConfig.barsInterval) {
          const nextBpm = bpm + speedConfig.bpmIncrement
          if (nextBpm <= speedConfig.endBpm) {
            setBpm(nextBpm)
            barsCountedRef.current = 1
            setBarsDisplay(1)
          } else {
            if (bpm < speedConfig.endBpm) setBpm(speedConfig.endBpm)
            setBarsDisplay(speedConfig.barsInterval)
          }
        }
      }
    }

    if (isPlaying && mode === 'TIME_TRAINER') {
      if (currentBeat === 0 && isCountInPhase) {
        barsCountedRef.current += 1
        if (barsCountedRef.current > 1) {
          setIsCountInPhase(false)
          barsCountedRef.current = 1
          setElapsedTime(0)
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentBeat])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.code === 'Space') {
        event.preventDefault()
        void togglePlay()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [togglePlay])

  // --- HELPERS ---
  const startTrainerCommon = (duration: number): void => {
    fullStop()
    setIsCountInPhase(countInEnabled)
    setTotalDuration(duration)

    if (engineRef.current) {
      setTimeout(async () => {
        await engineRef.current?.start()
        setIsPlaying(true)
      }, 50)
    }
  }

  const handleStartSpeedTrainer = (config: SpeedTrainerConfig): void => {
    setSpeedConfig(config)
    setBpm(config.startBpm)
    startTrainerCommon(calculateSpeedTrainerDuration(config, steps.length))
  }

  const handleStartTimeTrainer = (config: TimeTrainerConfig): void => {
    setTimeConfig(config)
    setBpm(config.bpm)
    startTrainerCommon(config.minutes * 60)
  }

  const handleBeatClick = (index: number): void => {
    const newSteps = [...steps]
    const currentType = newSteps[index].type
    let nextType: BeatType = 'ACCENT'
    if (currentType === 'ACCENT') nextType = 'NORMAL'
    else if (currentType === 'NORMAL') nextType = 'MUTE'
    newSteps[index] = { ...newSteps[index], type: nextType }
    setSteps(newSteps)
  }

  const adjustBpm = (delta: number, max = 300): void => {
    setBpm((prev) => clampBpm(prev + delta, max))
  }

  const handleModeSwitch = (targetMode: AppMode): void => {
    if (targetMode === mode) return
    setMode(targetMode)
    fullStop()
  }

  const showBottomDock = mode === 'FREE' || isPlaying || Boolean(speedConfig) || Boolean(timeConfig)

  return (
    <div className="app-container">
      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        volume={volume}
        onVolumeChange={setVolume}
        soundType={soundType}
        onSoundChange={setSoundType}
        countInEnabled={countInEnabled}
        onCountInChange={setCountInEnabled}
        keepScreenOn={keepScreenOn}
        onKeepScreenOnChange={setKeepScreenOn}
      />

      <TimeSignatureModal
        isOpen={timeSigModalOpen}
        current={timeSignature}
        onSelect={(signature) => {
          handleTimeSignatureChange(signature)
          fullStop()
        }}
        onClose={() => setTimeSigModalOpen(false)}
      />

      <AlertModal alertState={alertState} onClose={() => setAlertState(null)} />

      <header className="app-header">
        <div className="app-brand">
          <AppIcon size={28} />
          <span>MetriRamp</span>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="header-icon-btn"
            onClick={toggleLanguage}
            aria-label="Language"
          >
            <Globe size={18} />
            <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>
              {i18n.language.toUpperCase()}
            </span>
          </button>

          <button
            type="button"
            className="header-icon-btn"
            onClick={() => setIsDarkMode(!isDarkMode)}
            aria-label={isDarkMode ? t('themeLight') : t('themeDark')}
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          <button
            type="button"
            className="header-icon-btn"
            onClick={() => setSettingsOpen(true)}
            aria-label={t('settings')}
          >
            <Settings2 size={20} />
          </button>
        </div>
      </header>

      <div className="mode-tabs-wrapper">
        <div className="mode-tabs">
          <button
            type="button"
            className={`mode-tab-btn ${mode === 'FREE' ? 'active' : ''}`}
            onClick={() => handleModeSwitch('FREE')}
          >
            <Music size={16} />
            <span>{t('freeMode')}</span>
          </button>

          <button
            type="button"
            className={`mode-tab-btn ${mode === 'TIME_TRAINER' ? 'active' : ''}`}
            onClick={() => handleModeSwitch('TIME_TRAINER')}
          >
            <Clock size={16} />
            <span>{t('timeTrainer')}</span>
          </button>

          <button
            type="button"
            className={`mode-tab-btn ${mode === 'SPEED_TRAINER' ? 'active' : ''}`}
            onClick={() => handleModeSwitch('SPEED_TRAINER')}
          >
            <Gauge size={16} />
            <span>{t('speedTrainer')}</span>
          </button>
        </div>
      </div>

      <main className="main-content">
        {mode === 'FREE' && (
          <section className="bpm-card">
            <div className="bpm-readout">
              <span className="bpm-number">{bpm}</span>
              <span className="bpm-unit">BPM</span>
            </div>

            <div className="bpm-steppers">
              <button
                type="button"
                className="bpm-step-btn"
                onClick={() => adjustBpm(-5, 240)}
              >
                -5
              </button>
              <button
                type="button"
                className="bpm-step-btn"
                onClick={() => adjustBpm(-1, 240)}
              >
                -1
              </button>
              <button
                type="button"
                className="bpm-step-btn"
                onClick={() => adjustBpm(1, 240)}
              >
                +1
              </button>
              <button
                type="button"
                className="bpm-step-btn"
                onClick={() => adjustBpm(5, 240)}
              >
                +5
              </button>
            </div>

            <div className="bpm-slider-wrap">
              <input
                type="range"
                min="20"
                max="240"
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                aria-label="BPM"
              />
            </div>
          </section>
        )}

        {mode !== 'FREE' && (
          <>
            {(!speedConfig && mode === 'SPEED_TRAINER') ||
            (!timeConfig && mode === 'TIME_TRAINER') ? (
              <>
                {mode === 'SPEED_TRAINER' && (
                  <SpeedTrainerForm
                    onStartTrainer={handleStartSpeedTrainer}
                    onInvalidRange={() =>
                      setAlertState({
                        title: t('invalidBpmTitle'),
                        message: t('invalidBpmMessage'),
                        variant: 'warning'
                      })
                    }
                    isRunning={isPlaying}
                  />
                )}
                {mode === 'TIME_TRAINER' && (
                  <TimeTrainerForm onStart={handleStartTimeTrainer} isRunning={isPlaying} />
                )}
              </>
            ) : (
              <section className="trainer-active-card">
                {isCountInPhase && (
                  <div className="trainer-status-banner count-in">
                    <AlertCircle size={14} /> {t('getReady')}
                  </div>
                )}

                {!isPlaying && !isCountInPhase && (
                  <div className="trainer-status-banner paused">{t('paused')}</div>
                )}

                <div
                  className={`trainer-meta-row ${isCountInPhase || !isPlaying ? 'with-banner' : ''}`}
                >
                  {mode === 'SPEED_TRAINER' ? (
                    <>
                      <span>
                        {t('goal')} {speedConfig?.endBpm} BPM
                      </span>
                      <span>
                        {bpm >= (speedConfig?.endBpm || 0) ? (
                          <span
                            style={{
                              color: 'var(--beat-accent)',
                              display: 'inline-flex',
                              gap: '4px',
                              alignItems: 'center'
                            }}
                          >
                            <CheckCircle2 size={14} /> {t('maximum')}
                          </span>
                        ) : (
                          `${t('next')} ${bpm + (speedConfig?.bpmIncrement || 0)}`
                        )}
                      </span>
                    </>
                  ) : (
                    <>
                      <span>
                        {t('goal')} {timeConfig?.minutes} min
                      </span>
                      <span>{t('editable')}</span>
                    </>
                  )}
                </div>

                <div className="trainer-bpm-row">
                  {!isPlaying && mode === 'TIME_TRAINER' && (
                    <button
                      type="button"
                      className="circle-adjust-btn"
                      onClick={() => adjustBpm(-1, 300)}
                      aria-label="-1 BPM"
                    >
                      <Minus size={20} />
                    </button>
                  )}

                  <div
                    style={{
                      fontSize: '3.4rem',
                      fontWeight: 800,
                      color: isCountInPhase ? 'var(--beat-normal)' : 'var(--accent-color)',
                      lineHeight: 1,
                      opacity: isCountInPhase ? 0.7 : 1
                    }}
                  >
                    {bpm}
                  </div>

                  {!isPlaying && mode === 'TIME_TRAINER' && (
                    <button
                      type="button"
                      className="circle-adjust-btn"
                      onClick={() => adjustBpm(1, 300)}
                      aria-label="+1 BPM"
                    >
                      <Plus size={20} />
                    </button>
                  )}
                </div>

                <div
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: 'var(--text-secondary)',
                    marginTop: '4px'
                  }}
                >
                  {t('currentBpm')}
                </div>

                <div className="trainer-timer-pill">
                  <Timer size={16} />
                  <span>
                    {formatTime(elapsedTime)} / {formatTime(totalDuration)}
                  </span>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: isCountInPhase
                        ? '100%'
                        : mode === 'SPEED_TRAINER'
                          ? `${Math.min((barsDisplay / (speedConfig?.barsInterval || 1)) * 100, 100)}%`
                          : `${Math.min((elapsedTime / Math.max(totalDuration, 1)) * 100, 100)}%`,
                      backgroundColor: isCountInPhase
                        ? 'var(--beat-normal)'
                        : 'var(--accent-color)',
                      opacity: isCountInPhase ? 0.55 : 1
                    }}
                  />
                </div>

                <div
                  style={{
                    marginTop: '8px',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--text-secondary)'
                  }}
                >
                  {isCountInPhase
                    ? t('countInPhase')
                    : mode === 'SPEED_TRAINER'
                      ? t('measureProgress', {
                          current: barsDisplay,
                          total: speedConfig?.barsInterval
                        })
                      : t('timeProgress')}
                </div>
              </section>
            )}
          </>
        )}

        <button
          type="button"
          className="time-sig-trigger"
          onClick={() => setTimeSigModalOpen(true)}
        >
          <span className="time-sig-label">{t('timeSignature')}</span>
          <span className="time-sig-value">
            {timeSignature.numerator}/{timeSignature.denominator}
            <ChevronDown size={18} />
          </span>
        </button>

        <BeatDisplay steps={steps} currentStepIndex={currentBeat} onBeatClick={handleBeatClick} />
      </main>

      {showBottomDock && (
        <footer className="bottom-action-bar">
          {mode !== 'FREE' && (isPlaying || speedConfig || timeConfig) && (
            <button
              type="button"
              className="abort-btn"
              onClick={() => {
                fullStop()
                setSpeedConfig(null)
                setTimeConfig(null)
              }}
              aria-label={t('abort')}
              title={t('abort')}
            >
              <XCircle size={24} />
            </button>
          )}

          <button
            type="button"
            className={`play-fab ${isPlaying ? 'playing' : 'stopped'}`}
            onClick={() => void togglePlay()}
            aria-label={t('playPause')}
          >
            {isPlaying ? (
              <Pause size={32} fill="currentColor" />
            ) : (
              <Play size={32} fill="white" style={{ marginLeft: '4px' }} />
            )}
          </button>

          {mode !== 'FREE' && <div className="dock-spacer" />}
        </footer>
      )}
    </div>
  )
}

export default App
