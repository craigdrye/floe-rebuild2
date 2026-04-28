import { useEffect, useState, useMemo } from 'react'
import { Flame, Star, ShieldQuestion, User, ArrowLeft } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { getFilteredTracks } from '../../lib/trackData'

// Cycling colour-flow cuttlefish for the hero
const heroCharacters = [
  '/assets/cuttlefish/cuttlefish-color-flow-01.png',
  '/assets/cuttlefish/cuttlefish-color-flow-02.png',
  '/assets/cuttlefish/cuttlefish-color-flow-03.png',
  '/assets/cuttlefish/cuttlefish-color-flow-04.png',
  '/assets/cuttlefish/cuttlefish-color-flow-05.png',
  '/assets/cuttlefish/cuttlefish-color-flow-06.png',
  '/assets/cuttlefish/cuttlefish-color-flow-07.png',
  '/assets/cuttlefish/cuttlefish-color-flow-08.png',
]

const dailyQuotes = [
  {
    quote: 'Day by day, we trade confusion for momentum, drift with direction. For the thinkerers, the tinkerers. Lets do this!',
    author: 'Floe Cuttle',
  },
]

// Map discipline names to fun character images
const disciplineCharacters: Record<string, string> = {
  'Maths': '/assets/fun_characters_transparent/einstein.png',
  'Science': '/assets/fun_characters_transparent/science.png',
  'English': '/assets/fun_characters_transparent/scholar.png',
  'History': '/assets/fun_characters_transparent/history.png',
  'Geography': '/assets/fun_characters_transparent/explorer.png',
  'Philosophy': '/assets/fun_characters_transparent/philosophy.png',
  'Finance': '/assets/fun_characters_transparent/finance.png',
  'Technology': '/assets/fun_characters_transparent/mechanic.png',
  'Space': '/assets/fun_characters_transparent/space.png',
  'Astronomy': '/assets/fun_characters_transparent/astronomy.png',
}

// Ambient bubbles for the menu
function MenuBubbles() {
  const bubbles = useMemo(() =>
    Array.from({ length: 8 }, (_, i) => ({
      id: i,
      left: `${10 + Math.random() * 80}%`,
      size: 3 + Math.random() * 8,
      delay: `${Math.random() * 10}s`,
      duration: `${10 + Math.random() * 14}s`,
      opacity: 0.08 + Math.random() * 0.12,
    })), [])

  return (
    <div className="menu-bubbles" aria-hidden="true">
      {bubbles.map((b) => (
        <span
          key={b.id}
          className="welcome-bubble"
          style={{
            left: b.left,
            width: b.size,
            height: b.size,
            animationDelay: b.delay,
            animationDuration: b.duration,
            opacity: b.opacity,
          }}
        />
      ))}
    </div>
  )
}

export function TrackSelectScreen() {
  const {
    setShowAudience,
    selectedAge,
    selectedStageDetail,
    selectedDiscipline,
    setSelectedDiscipline,
    setSelectedTrack,
    setIndex,
    setSelectedAnswerId,
    setShowHint,
    setScreen
  } = useStore()

  const [mounted, setMounted] = useState(false)
  const [heroIndex, setHeroIndex] = useState(0)

  useEffect(() => {
    requestAnimationFrame(() => setMounted(true))
  }, [])

  // Cycle hero character colour flow
  useEffect(() => {
    const interval = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroCharacters.length)
    }, 1200)
    return () => clearInterval(interval)
  }, [])

  const visibleTracks = getFilteredTracks(selectedAge, selectedStageDetail, selectedDiscipline)
  const ageFilteredTracks = getFilteredTracks(selectedAge, selectedStageDetail, 'All')
  const ageDisciplines = ['All', ...Array.from(new Set(ageFilteredTracks.map((track) => track.discipline)))]

  const dailyQuote = dailyQuotes[0]

  // Get a character for the current discipline filter
  const disciplineChar = selectedDiscipline !== 'All' ? disciplineCharacters[selectedDiscipline] : null

  return (
    <main className={`menu-shell ${mounted ? 'mounted' : ''}`}>
      <MenuBubbles />

      {/* Top navigation bar */}
      <nav className="menu-topbar">
        <div className="menu-topbar-left">
          <div className="menu-topbar-logo">
            {heroCharacters.map((src, i) => (
              <img
                key={src}
                className={`flow-frame ${i === heroIndex ? 'flow-frame-active' : ''}`}
                src={src}
                alt=""
              />
            ))}
          </div>
          <span className="menu-topbar-brand">Floe</span>
        </div>

        <div className="menu-topbar-right">
          <div className="stat-chips">
            <span className="stat-chip stat-chip-streak"><Flame size={14} /> <strong>0</strong></span>
            <span className="stat-chip stat-chip-xp"><Star size={14} /> <strong>0 XP</strong></span>
            <span className="stat-chip stat-chip-debrief"><ShieldQuestion size={14} /> <strong>0</strong></span>
          </div>
          <button className="profile-btn" type="button">
            <User size={16} />
          </button>
        </div>
      </nav>

      {/* Hero section with quote */}
      <section className="menu-hero-v2">
        <div className="menu-hero-text">
          <h1 className="menu-hero-title">Grow with Floe</h1>
          <p className="menu-hero-subtitle">Learn the thing with Floe Cuttlefish.</p>
        </div>
        <figure className="menu-hero-quote">
          <blockquote>&ldquo;{dailyQuote.quote}&rdquo;</blockquote>
          <figcaption>&mdash; {dailyQuote.author}</figcaption>
        </figure>
      </section>

      {/* Track browser */}
      <section className="track-select-v2" aria-label="Select a quiz track">
        <div className="track-select-header">
          <div>
            <p className="eyebrow">Choose your track</p>
            <h2>What are we training for?</h2>
          </div>
          {disciplineChar && (
            <img className="discipline-character" src={disciplineChar} alt={selectedDiscipline} />
          )}
        </div>

        <div className="course-browser-v2" aria-label="Browse all quizzes by discipline">
          <div className="course-browser-top">
            <div className="discipline-tabs" role="tablist" aria-label="Filter quizzes by discipline">
              {ageDisciplines.map((discipline) => (
                <button
                  key={discipline}
                  className={selectedDiscipline === discipline ? 'active' : ''}
                  onClick={() => setSelectedDiscipline(discipline)}
                  type="button"
                >
                  {discipline}
                </button>
              ))}
            </div>
            <span className="track-count">{visibleTracks.length} available</span>
          </div>

          <div className="all-courses-grid">
            {visibleTracks.map((track) => (
              <button
                key={`browse-${track.id}`}
                className={`track-card compact ${track.status === 'soon' ? 'locked' : ''}`}
                style={{ '--track': track.accent } as React.CSSProperties}
                onClick={() => {
                  if (track.status === 'playable') {
                    setSelectedTrack(track.id)
                    setIndex(0)
                    setSelectedAnswerId(null)
                    setShowHint(false)
                    setScreen('map')
                  }
                }}
              >
                <span className="track-icon">{track.icon}</span>
                <span className="track-status">{track.discipline}</span>
                <strong>{track.title}</strong>
                <span>{track.subtitle}</span>
                <span className="skill-tags">
                  {track.skills.map((skill) => (
                    <small key={`browse-${track.id}-${skill}`}>{skill}</small>
                  ))}
                </span>
              </button>
            ))}
          </div>
          {!visibleTracks.length && (
            <div className="no-course-state">
              <img className="no-course-character" src="/assets/fun_characters_transparent/thought.png" alt="" />
              <p>No matching quiz track for this stage yet.</p>
              <p className="no-course-hint">Try another discipline, or suggest one below.</p>
            </div>
          )}
        </div>

        <div className="track-suggestion-v2">
          <div className="suggestion-content">
            <p className="eyebrow">Missing something?</p>
            <p>Don&apos;t see the quiz track you want? Suggest it!</p>
          </div>
          <textarea
            className="track-suggestion-box"
            placeholder="Suggest a quiz track, topic, or strange new obsession..."
            aria-label="Suggest a new quiz track"
            rows={3}
          />
        </div>
      </section>

      <button
        className="menu-back"
        onClick={() => {
          setSelectedTrack(null)
          setShowAudience(true)
        }}
        type="button"
      >
        <ArrowLeft size={16} />
        Back to start
      </button>
    </main>
  )
}
