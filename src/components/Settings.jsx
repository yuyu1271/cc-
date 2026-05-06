import React, { useState } from 'react'
import './Settings.css'

function Settings({ settings, onSave, onClose }) {
  const [localSettings, setLocalSettings] = useState({ ...settings })

  const handleChange = (key, value) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }))
  }

  const handleSave = () => {
    onSave(localSettings)
  }

  return (
    <div className="settings-overlay">
      <div className="settings-panel">
        <div className="settings-header">
          <h2>设置</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        <div className="settings-content">
          <div className="setting-item">
            <label>专注时长: {localSettings.focusDuration} 分钟</label>
            <input
              type="range"
              min="15"
              max="60"
              value={localSettings.focusDuration}
              onChange={(e) => handleChange('focusDuration', Number(e.target.value))}
            />
          </div>

          <div className="setting-item">
            <label>短休息: {localSettings.shortBreakDuration} 分钟</label>
            <input
              type="range"
              min="3"
              max="15"
              value={localSettings.shortBreakDuration}
              onChange={(e) => handleChange('shortBreakDuration', Number(e.target.value))}
            />
          </div>

          <div className="setting-item">
            <label>长休息: {localSettings.longBreakDuration} 分钟</label>
            <input
              type="range"
              min="10"
              max="30"
              value={localSettings.longBreakDuration}
              onChange={(e) => handleChange('longBreakDuration', Number(e.target.value))}
            />
          </div>

          <div className="setting-item">
            <label>长休息间隔: {localSettings.longBreakInterval} 个番茄</label>
            <input
              type="range"
              min="2"
              max="6"
              value={localSettings.longBreakInterval}
              onChange={(e) => handleChange('longBreakInterval', Number(e.target.value))}
            />
          </div>
        </div>

        <button className="save-btn" onClick={handleSave}>保存</button>
      </div>
    </div>
  )
}

export default Settings