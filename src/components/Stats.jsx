import React from 'react'
import './Stats.css'

function Stats({ todayCount, completedPomodoros }) {
  return (
    <div className="stats">
      <div className="stat-item">
        <span className="stat-value">{todayCount}</span>
        <span className="stat-label">今日番茄</span>
      </div>
    </div>
  )
}

export default Stats