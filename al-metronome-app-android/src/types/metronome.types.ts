export type BeatType = 'ACCENT' | 'NORMAL' | 'MUTE'
export type SoundType = 'DIGITAL' | 'MECHANICAL' | 'BEEP' | 'WAV'
export type AppMode = 'FREE' | 'SPEED_TRAINER' | 'TIME_TRAINER'

export interface BeatStep {
  index: number
  type: BeatType
}

export interface MetronomeState {
  bpm: number
  isPlaying: boolean
  beatsPerBar: number
  currentBeatIndex: number
  steps: BeatStep[]
}

export interface SpeedTrainerConfig {
  startBpm: number
  endBpm: number
  bpmIncrement: number
  barsInterval: number
  isEnabled: boolean
}

export interface MetronomeSettings {
  volume: number
  soundType: SoundType
}

export interface TimeTrainerConfig {
  bpm: number
  minutes: number
}

export interface TimeSignature {
  numerator: number
  denominator: number
}

export interface AppAlertState {
  title: string
  message: string
  variant: 'info' | 'warning' | 'success'
}
