import React, { useState, useEffect, useRef, useCallback } from 'react'
import TitleBar from './components/TitleBar'
import Timer from './components/Timer'
import Controls from './components/Controls'
import Settings from './components/Settings'
import Stats from './components/Stats'
import './App.css'

const MODES = {
  FOCUS: 'focus',
  SHORT_BREAK: 'shortBreak',
  LONG_BREAK: 'longBreak'
}

function App() {
  const [mode, setMode] = useState(MODES.FOCUS)
  const [timeLeft, setTimeLeft] = useState(25 * 60)
  const [isRunning, setIsRunning] = useState(false)
  const [settings, setSettings] = useState({
    focusDuration: 25,
    shortBreakDuration: 5,
    longBreakDuration: 15,
    longBreakInterval: 4
  })
  const [todayCount, setTodayCount] = useState(0)
  const [showSettings, setShowSettings] = useState(false)
  const [completedPomodoros, setCompletedPomodoros] = useState(0)

  const audioContextRef = useRef(null)
  const intervalRef = useRef(null)

  const getDuration = useCallback((mode) => {
    switch (mode) {
      case MODES.FOCUS:
        return settings.focusDuration * 60
      case MODES.SHORT_BREAK:
        return settings.shortBreakDuration * 60
      case MODES.LONG_BREAK:
        return settings.longBreakDuration * 60
      default:
        return 25 * 60
    }
  }, [settings])

  useEffect(() => {
    const loadSettings = async () => {
      if (window.electronAPI) {
        const savedSettings = await window.electronAPI.getSettings()
        setSettings(savedSettings)
        setTimeLeft(savedSettings.focusDuration * 60)

        const count = await window.electronAPI.getTodayCount()
        setTodayCount(count)
      }
    }
    loadSettings()
  }, [])

  const playSound = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
    }
    const ctx = audioContextRef.current
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    oscillator.frequency.value = 800
    oscillator.type = 'sine'

    gainNode.gain.setValueAtTime(0.3, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5)

    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + 0.5)
  }

  const showNotification = (title, body) => {
    if (window.electronAPI) {
      window.electronAPI.showNotification(title, body)
    }
  }

  const handleTimerComplete = useCallback(async () => {
    playSound()

    if (mode === MODES.FOCUS) {
      const newCount = await window.electronAPI?.incrementTodayCount()
      setTodayCount(newCount)
      setCompletedPomodoros(prev => prev + 1)

      const nextMode = (completedPomodoros + 1) % settings.longBreakInterval === 0
        ? MODES.LONG_BREAK
        : MODES.SHORT_BREAK

      showNotification('番茄钟', '专注时间结束！休息一下吧 🌱')
      setMode(nextMode)
      setTimeLeft(getDuration(nextMode))
    } else {
      showNotification('番茄钟', '休息结束！准备开始下一个番茄 🍅')
      setMode(MODES.FOCUS)
      setTimeLeft(getDuration(MODES.FOCUS))
    }

    setIsRunning(false)
  }, [mode, completedPomodoros, settings.longBreakInterval, getDuration])

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(intervalRef.current)
            handleTimerComplete()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRunning, handleTimerComplete])

  const handleStartPause = () => {
    setIsRunning(!isRunning)
  }

  const handleReset = () => {
    setIsRunning(false)
    setTimeLeft(getDuration(mode))
  }

  const handleSkip = () => {
    if (mode === MODES.FOCUS) {
      const nextMode = (completedPomodoros) % settings.longBreakInterval === 0
        ? MODES.LONG_BREAK
        : MODES.SHORT_BREAK
      setMode(nextMode)
      setTimeLeft(getDuration(nextMode))
    } else {
      setMode(MODES.FOCUS)
      setTimeLeft(getDuration(MODES.FOCUS))
    }
    setIsRunning(false)
  }

  const handleSaveSettings = async (newSettings) => {
    setSettings(newSettings)
    if (!isRunning) {
      setTimeLeft(getDuration(mode))
    }
    if (window.electronAPI) {
      await window.electronAPI.saveSettings(newSettings)
    }
    setShowSettings(false)
  }

  const getModeLabel = () => {
    switch (mode) {
      case MODES.FOCUS:
        return '专注中'
      case MODES.SHORT_BREAK:
        return '短休息'
      case MODES.LONG_BREAK:
        return '长休息'
      default:
        return ''
    }
  }

  const getModeColor = () => {
    return mode === MODES.FOCUS ? '#FF6B6B' : '#4ECDC4'
  }

  return (
    <div className="app">
      <TitleBar />

      <main className="main-content">
        <Timer
          timeLeft={timeLeft}
          totalTime={getDuration(mode)}
          mode={mode}
          label={getModeLabel()}
          color={getModeColor()}
          isRunning={isRunning}
        />

        <Controls
          isRunning={isRunning}
          onStartPause={handleStartPause}
          onReset={handleReset}
          onSkip={handleSkip}
        />

        <Stats todayCount={todayCount} completedPomodoros={completedPomodoros} />

        <button className="settings-btn" onClick={() => setShowSettings(true)}>
          ⚙ 设置
        </button>
      </main>

      {showSettings && (
        <Settings
          settings={settings}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  )
}

export default App