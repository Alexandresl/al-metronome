import React from 'react'

interface AppIconProps {
  size?: number
  color?: string
  secondaryColor?: string
  className?: string
}

export const AppIcon: React.FC<AppIconProps> = ({
  size = 32,
  color = 'var(--accent-color)',
  secondaryColor = 'var(--secondary-accent)',
  className = ''
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 256 256"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <rect
        x="16"
        y="16"
        width="224"
        height="224"
        rx="56"
        fill={color}
        fillOpacity="0.12"
        stroke={color}
        strokeWidth="12"
      />
      <rect x="64" y="164" width="24" height="32" rx="8" fill={secondaryColor} fillOpacity="0.6" />
      <rect x="102" y="132" width="24" height="64" rx="8" fill={secondaryColor} fillOpacity="0.82" />
      <rect x="140" y="96" width="24" height="100" rx="8" fill={color} />
      <line
        x1="80"
        y1="120"
        x2="184"
        y2="58"
        stroke={color}
        strokeWidth="14"
        strokeLinecap="round"
      />
      <circle cx="184" cy="58" r="16" fill={secondaryColor} />
    </svg>
  )
}
