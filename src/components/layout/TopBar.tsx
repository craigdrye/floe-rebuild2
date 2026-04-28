import { House, Compass, BookOpen, Flame, Heart, Star, Target } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { Cuttlefish, StaticMascot } from '../common/Cuttlefish'

interface TopBarProps {
  title: string
  showMascot?: boolean
  showReferenceGuide?: boolean
}

export function TopBar({ title, showMascot = true, showReferenceGuide = false }: TopBarProps) {
  const { 
    progress, 
    goHome, 
    setSelectedTrack, 
    screen 
  } = useStore()

  const mood = 'neutral' // This can be expanded to be dynamic based on global state if needed

  return (
    <section className="topbar">
      <div className="brand">
        {showMascot && (
          screen === 'lesson' ? (
            <StaticMascot src="/assets/cuttlefish/all-variants-normalized/05.png" />
          ) : (
            <Cuttlefish mood={mood} />
          )
        )}
        <div>
          <p className="eyebrow">{title}</p>
          <h1>Floe training</h1>
        </div>
      </div>
      <div className="score-strip">
        <button className="track-back" onClick={goHome}>
          <House size={16} />
          Home
        </button>
        <button className="track-back" onClick={() => setSelectedTrack(null)}>
          <Compass size={16} />
          Tracks
        </button>
        {showReferenceGuide && (
          <a 
            className="track-back" 
            href="/assets/reference-guides/quant-finance-interviews.pdf" 
            target="_blank" 
            rel="noreferrer"
          >
            <BookOpen size={16} />
            Reference guide
          </a>
        )}
        <div>
          <Flame size={17} />
          <span>{progress.streak} day</span>
        </div>
        <div>
          <Heart size={17} />
          <span>{progress.energy}/5 focus</span>
        </div>
        <div>
          <Star size={17} />
          <span>{progress.xp} XP</span>
        </div>
        <div>
          <Target size={17} />
          <span>{progress.readiness}% ready</span>
        </div>
      </div>
    </section>
  )
}
