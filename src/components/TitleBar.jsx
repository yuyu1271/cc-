import React from 'react'
import './TitleBar.css'

function TitleBar() {
  const handleMinimize = () => {
    window.electronAPI?.minimizeWindow()
  }

  const handleClose = () => {
    window.electronAPI?.closeWindow()
  }

  return (
    <div className="title-bar">
      <span className="title">番茄钟</span>
      <div className="window-controls">
        <button className="control-btn minimize" onClick={handleMinimize}>−</button>
        <button className="control-btn close" onClick={handleClose}>×</button>
      </div>
    </div>
  )
}

export default TitleBar