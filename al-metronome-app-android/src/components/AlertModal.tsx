import React from 'react'
import { useTranslation } from 'react-i18next'
import { AlertCircle, CheckCircle2, Info } from 'lucide-react'
import { AppAlertState } from '../types/metronome.types'
import './AlertModal.css'

interface AlertModalProps {
  alertState: AppAlertState | null
  onClose: () => void
}

export const AlertModal: React.FC<AlertModalProps> = ({ alertState, onClose }) => {
  const { t } = useTranslation()

  if (!alertState) return null

  const Icon =
    alertState.variant === 'success'
      ? CheckCircle2
      : alertState.variant === 'warning'
        ? AlertCircle
        : Info

  return (
    <div className="alert-overlay" onClick={onClose}>
      <div className="alert-card" onClick={(e) => e.stopPropagation()}>
        <div className={`alert-icon-wrap ${alertState.variant}`}>
          <Icon size={28} />
        </div>
        <h3 className="alert-title">{alertState.title}</h3>
        <p className="alert-message">{alertState.message}</p>
        <button type="button" className="alert-ok-btn" onClick={onClose}>
          {t('ok')}
        </button>
      </div>
    </div>
  )
}
