import { useMemo, useState, useEffect } from 'react'
import { Flame, Repeat2, Sparkles, Headphones, CheckCircle2, Map, ArrowLeft } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { useQuizData } from '../../hooks/useQuizData'
import { mapScenery } from '../../lib/mapData'
import { TopBar } from '../layout/TopBar'

// Colour-flow frames for the hopping Floe
const floeFrames = [
  '/assets/cuttlefish/cuttlefish-color-flow-01.png',
  '/assets/cuttlefish/cuttlefish-color-flow-02.png',
  '/assets/cuttlefish/cuttlefish-color-flow-03.png',
  '/assets/cuttlefish/cuttlefish-color-flow-04.png',
  '/assets/cuttlefish/cuttlefish-color-flow-05.png',
  '/assets/cuttlefish/cuttlefish-color-flow-06.png',
  '/assets/cuttlefish/cuttlefish-color-flow-07.png',
  '/assets/cuttlefish/cuttlefish-color-flow-08.png',
]

export function MapScreen() {
  const { 
    progress, 
    mode, 
    setMode, 
    setIndex, 
    setSelectedAnswerId, 
    setShowHint, 
    setScreen,
    setSelectedTrack,
  } = useStore()
  
  const { 
    selectedTrackInfo, 
    isSelectedCatalogReady, 
    dailyQuestions, 
    mapNodes,
    baseQuestion,
    mapBackground
  } = useQuizData()

  const QUESTIONS_PER_STAGE = 4

  const [floeFrame, setFloeFrame] = useState(0)

  // Cycle Floe's colour
  useEffect(() => {
    const interval = setInterval(() => {
      setFloeFrame((prev) => (prev + 1) % floeFrames.length)
    }, 1200)
    return () => clearInterval(interval)
  }, [])
  
  const completedCount = progress.solved.filter((id) => dailyQuestions.some((q) => q.id === id)).length

  // Figure out which stage Floe is at (each stage = 4 questions)
  const currentStageIndex = useMemo(() => {
    const solvedInDaily = dailyQuestions.filter((q) => progress.solved.includes(q.id))
    return Math.min(Math.floor(solvedInDaily.length / QUESTIONS_PER_STAGE), 3)
  }, [dailyQuestions, progress.solved])

  // How many questions solved in the current stage
  const stageProgress = useMemo(() => {
    const start = currentStageIndex * QUESTIONS_PER_STAGE
    const stageQuestions = dailyQuestions.slice(start, start + QUESTIONS_PER_STAGE)
    return stageQuestions.filter((q) => progress.solved.includes(q.id)).length
  }, [currentStageIndex, dailyQuestions, progress.solved])

  if (!isSelectedCatalogReady) {
    return (
      <main className="app-shell">
        <TopBar title={selectedTrackInfo.title} />
        <section className="dashboard">
          <article className="mission">
            <div className="mission-copy">
              <p className="eyebrow">Loading quiz bank</p>
              <h2>{selectedTrackInfo.title}</h2>
              <p>Pulling in the question set for this stage now.</p>
            </div>
          </article>
        </section>
      </main>
    )
  }

  return (
    <main className="app-shell">
      <TopBar title={selectedTrackInfo.title} showReferenceGuide={selectedTrackInfo.id === 'quant'} />
      
      <section className="dashboard">
        <article className="mission">
          <div className="mission-copy">
            <p className="eyebrow">Season 1: {selectedTrackInfo.title}</p>
            <h2>{selectedTrackInfo.id === 'quant' ? 'Survive the interview reef' : 'Test the first four stops'}</h2>
            <p>
              You are underwater in the problem space. Each solved stop builds a route through the
              reef, from first foothold to moonshot.
            </p>
          </div>
          <div className="mode-switch" aria-label="Practice mode">
            <button className={mode === 'daily' ? 'active' : ''} onClick={() => { setMode('daily'); setIndex(0); setSelectedAnswerId(null); setScreen('map') }}>
              <Flame size={16} /> Daily
            </button>
            <button className={mode === 'practice' ? 'active' : ''} onClick={() => { setMode('practice'); setIndex(0); setSelectedAnswerId(null); setScreen('map') }}>
              <Repeat2 size={16} /> Endless
            </button>
            <button className={mode === 'doom' ? 'active' : ''} onClick={() => { setMode('doom'); setIndex(0); setSelectedAnswerId(null); setScreen('map') }}>
              <Sparkles size={16} /> Doom Scroll
            </button>
            <button className={mode === 'podcast' ? 'active' : ''} onClick={() => { setMode('podcast'); setIndex(0); setSelectedAnswerId(null); setScreen('map') }}>
              <Headphones size={16} /> Robo Podcast
            </button>
          </div>
        </article>

        <article className="readiness">
          <div className="ring" style={{ '--score': `${progress.readiness}%` } as React.CSSProperties}>
            <span>{progress.readiness}</span>
          </div>
          <div>
            <h3>{selectedTrackInfo.id === 'quant' ? 'Interview readiness' : 'Quiz readiness'}</h3>
            <p>{completedCount}/16 daily reps solved. The cuttlefish is changing color, emotionally and legally.</p>
          </div>
        </article>
      </section>

      <section className="lesson-path" aria-label={`${selectedTrackInfo.title} lesson path`}>
        <div className="path-header">
          <div>
            <p className="eyebrow">Skill path</p>
            <h2>Today&apos;s map</h2>
          </div>
          <div className="path-key">
            <span><CheckCircle2 size={15} /> cleared</span>
            <span><Map size={15} /> current</span>
          </div>
        </div>
        <div 
          className="path-track" 
          style={mapBackground ? { backgroundImage: `linear-gradient(rgba(248, 253, 250, 0.14), rgba(248, 253, 250, 0.14)), url('${mapBackground}')` } : undefined}
        >
          <svg className="map-route" viewBox="0 0 1000 250" preserveAspectRatio="none" aria-hidden="true">
            <path
              d="M 78 178 C 190 40, 285 44, 380 134 S 560 246, 650 114 S 815 18, 930 92"
              pathLength="100"
            />
          </svg>

          {/* Floe hops to the current stage */}
          <div className={`map-floe node-${currentStageIndex + 1}`} key={`floe-${currentStageIndex}`}>
            <div className="map-floe-sprite">
              {floeFrames.map((src, i) => (
                <img
                  key={src}
                  className={`flow-frame ${i === floeFrame ? 'flow-frame-active' : ''}`}
                  src={src}
                  alt=""
                />
              ))}
            </div>
          </div>

          {mapNodes.map((node, nodeIndex) => {
            const stageStart = nodeIndex * QUESTIONS_PER_STAGE
            const stageQuestions = dailyQuestions.slice(stageStart, stageStart + QUESTIONS_PER_STAGE)
            const stageSolved = stageQuestions.filter((q) => progress.solved.includes(q.id)).length
            const stageComplete = stageSolved >= QUESTIONS_PER_STAGE
            const isCurrent = nodeIndex === currentStageIndex
            return (
              <button
                key={node.id}
                className={`path-node node-${nodeIndex + 1} ${stageComplete ? 'solved' : ''} ${isCurrent ? 'current' : ''}`}
                onClick={() => {
                  setMode('daily')
                  setIndex(nodeIndex * QUESTIONS_PER_STAGE)
                  setSelectedAnswerId(null)
                  setShowHint(false)
                  setScreen('map')
                }}
              >
                <span className="map-place">{mapScenery[nodeIndex]}</span>
                <span className="node-badge">
                  {stageComplete ? <CheckCircle2 size={18} /> : `${stageSolved}/${QUESTIONS_PER_STAGE}`}
                </span>
                <span>{node.chapter}</span>
                <small>{stageComplete ? 'Complete!' : `${stageSolved}/${QUESTIONS_PER_STAGE} solved`}</small>
              </button>
            )
          })}
        </div>

        <div className="map-brief">
          <div>
            <p className="eyebrow">Stage {currentStageIndex + 1} &middot; {stageProgress}/{QUESTIONS_PER_STAGE} solved</p>
            <h3>{baseQuestion?.chapter}</h3>
            <p>{baseQuestion?.briefing}</p>
          </div>
          <button className="lets-go" onClick={() => {
             // Find the first unsolved question in the current stage
             const stageStart = currentStageIndex * QUESTIONS_PER_STAGE
             const stageQuestions = dailyQuestions.slice(stageStart, stageStart + QUESTIONS_PER_STAGE)
             const firstUnsolved = stageQuestions.findIndex((q) => !progress.solved.includes(q.id))
             const startIdx = firstUnsolved >= 0 ? stageStart + firstUnsolved : stageStart
             setIndex(startIdx)
             setSelectedAnswerId(null)
             setShowHint(false)
             setScreen('lesson')
             window.scrollTo({ top: 0, behavior: 'smooth' })
          }}>
            <Sparkles size={18} />
            Let&apos;s go!
          </button>
        </div>
      </section>

      <button
        className="app-back"
        onClick={() => setSelectedTrack(null)}
        type="button"
      >
        <ArrowLeft size={16} />
        Back to tracks
      </button>
    </main>
  )
}
