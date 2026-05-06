import React from 'react'
import './Controls.css'

function Controls({ isRunning, onStartPause, onReset, onSkip }) {
  return (
    <div className="controls">
      <button className="control-btn reset" onClick={onReset} title="重置">
        ↺
      </button>
      <button
        className="control-btn play-pause"
        onClick={onStartPause}
        title={isRunning ? '暂停' : '开始'}
      >
        {isRunning ? '⏸' : '▶'}
      </button>
      <button className="control-btn skip" onClick={onSkip} title="跳过">
        ⏭
      </button>
    </div>
  )
}

export default Controls