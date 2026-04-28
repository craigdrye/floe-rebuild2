import { useEffect } from 'react'
import './App.css'
import { useStore } from './store/useStore'
import { WelcomeScreen } from './components/screens/WelcomeScreen'
import { AudienceSelectScreen } from './components/screens/AudienceSelectScreen'
import { TrackSelectScreen } from './components/screens/TrackSelectScreen'
import { MapScreen } from './components/screens/MapScreen'
import { TrainerScreen } from './components/screens/TrainerScreen'

function App() {
  const { 
    showWelcome, 
    showAudience,
    selectedTrack, 
    screen 
  } = useStore()

  useEffect(() => {
    document.title = 'Floe'
  }, [])

  useEffect(() => {
    document.body.classList.toggle('menu-mode', !showWelcome)
    return () => {
      document.body.classList.remove('menu-mode')
    }
  }, [showWelcome])

  if (showWelcome) {
    return <WelcomeScreen />
  }

  if (showAudience) {
    return <AudienceSelectScreen />
  }

  if (!selectedTrack) {
    return <TrackSelectScreen />
  }

  if (screen === 'map') {
    return <MapScreen />
  }

  return <TrainerScreen />
}

export default App
