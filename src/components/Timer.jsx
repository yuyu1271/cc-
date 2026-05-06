import React from 'react'
import './Timer.css'

function Timer({ timeLeft, totalTime, mode, label, color, isRunning }) {
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const displayTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`

  const progress = totalTime > 0 ? timeLeft / totalTime : 1
  const circumference = 2 * Math.PI * 108
  const strokeDashoffset = circumference * (1 - progress)

  return (
    <div className="timer">
      <svg className="progress-ring" width="240" height="240" viewBox="0 0 240 240">
        <circle
          className="progress-ring-bg"
          cx="120"
          cy="120"
          r="108"
          fill="none"
          stroke="#262626"
          strokeWidth="6"
        />
        <circle
          className="progress-ring-progress"
          cx="120"
          cy="120"
          r="108"
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform="rotate(-90 120 120)"
          style={{ transition: 'stroke-dashoffset 0.5s ease' }}
        />
      </svg>

      <div className="timer-content">
        <span className="time-display">{displayTime}</span>
        <span className="mode-label" style={{ color }}>{label}</span>
      </div>
    </div>
  )
}

export default Timer