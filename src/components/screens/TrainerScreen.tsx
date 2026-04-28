import { useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Brain, BookOpen, Calculator, CheckCircle2, XCircle, Sparkles, ShieldQuestion, Repeat2, Trophy, ArrowLeft } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { useQuizData } from '../../hooks/useQuizData'
import { TopBar } from '../layout/TopBar'
import { SpeakerPortrait } from '../common/SpeakerPortrait'
import { calculateExpression } from '../../lib/mathUtils'
import { playSuccessSound, playWrongSound } from '../../lib/audio'
import type { Answer } from '../../data/questionCatalog/types'

export function TrainerScreen() {
  const {
    progress,
    setProgress,
    mode,
    index,
    setIndex,
    selectedAnswerId,
    setSelectedAnswerId,
    showHint,
    setShowHint,
    incrementAnswerShuffleSeed,
    calculatorInput,
    setCalculatorInput,
    thoughts,
    setThought,
    wrongAnswerFeedback,
    setWrongAnswerFeedback,
    setScreen,
    setRemixSeed,
    setWordingMode,
  } = useStore()

  const {
    selectedTrackInfo,
    activeSet,
    baseQuestion,
    question,
    visibleAnswers,
    remixSeed
  } = useQuizData()

  useEffect(() => {
    setCalculatorInput('')
  }, [baseQuestion.id, remixSeed, setCalculatorInput])

  const thoughtKey = `${baseQuestion.id}-${remixSeed}`
  const calculatorResult = useMemo(() => calculateExpression(calculatorInput), [calculatorInput])
  
  const selectedAnswer = question.answers.find((answer) => answer.id === selectedAnswerId)
  const isCorrect = selectedAnswer?.correct

  const choose = (answer: Answer) => {
    if (selectedAnswerId) return
    setSelectedAnswerId(answer.id)

    if (answer.correct) {
      playSuccessSound()
      const firstSolve = !progress.solved.includes(question.id)
      const todayKey = new Date().toISOString().slice(0, 10)
      
      setProgress((current) => ({
        ...current,
        readiness: Math.min(100, current.readiness + (question.kind === 'deep' ? 9 : 5)),
        xp: current.xp + question.xp,
        energy: Math.min(5, current.energy + 1),
        solved: firstSolve ? [...current.solved, question.id] : current.solved,
        lastVisit: todayKey,
      }))
      
      confetti({ particleCount: question.kind === 'deep' ? 80 : 40, spread: 64, origin: { y: 0.7 } })
    } else {
      playWrongSound()
      setProgress((current) => ({
        ...current,
        energy: Math.max(0, current.energy - 1),
      }))
    }
  }

  const QUESTIONS_PER_STAGE = 4

  const nextQuestion = () => {
    if (isCorrect) {
      // Check if we just completed a stage boundary (every 4 questions)
      const nextIndex = index + 1
      const currentStage = Math.floor(index / QUESTIONS_PER_STAGE)
      const nextStage = Math.floor(nextIndex / QUESTIONS_PER_STAGE)
      const stageJustCompleted = nextStage > currentStage

      if (mode === 'daily' && (nextIndex >= activeSet.length || stageJustCompleted)) {
        // Return to map so Floe hops to the next stage
        setScreen('map')
        if (nextIndex < activeSet.length) {
          setIndex(nextIndex)
        }
      } else {
        setIndex((current) => (current + 1) % activeSet.length)
      }
      incrementAnswerShuffleSeed()
      setSelectedAnswerId(null)
      setShowHint(false)
      return
    }

    if (mode !== 'daily') {
      setIndex((current) => (current + 1) % activeSet.length)
    }
    setScreen('map')
    setSelectedAnswerId(null)
    setShowHint(false)
  }

  const resetQuestion = () => {
    setRemixSeed(baseQuestion.id, (current) => current + 1)
    incrementAnswerShuffleSeed()
    setSelectedAnswerId(null)
    setShowHint(false)
  }

  const askDifferently = () => {
    setWordingMode(baseQuestion.id, (current) => (current + 1) % 3)
    incrementAnswerShuffleSeed()
    setSelectedAnswerId(null)
    setShowHint(false)
  }

  return (
    <main className="app-shell">
      <TopBar title={selectedTrackInfo.title} />
      
      <section className="trainer">
        <div className="question-meta">
          <span>{question.kind === 'deep' ? 'Boss puzzle' : 'Quick drill'}</span>
          <span>{question.topic}</span>
          <span>{question.xp} XP</span>
          <span>{index + 1}/{activeSet.length}</span>
          {mode === 'doom' && <span>Doom Scroll</span>}
          {mode === 'podcast' && <span>Robo Podcast</span>}
        </div>

        <AnimatePresence mode="wait">
          <motion.article
            key={`${mode}-${question.id}`}
            className="question-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
          >
            <div className="question-heading">
              <Brain />
              <div>
                <p className="eyebrow">{question.chapter}</p>
                <h2>{question.title}</h2>
              </div>
            </div>

            <div className="story-card">
              <div className="speaker">
                <SpeakerPortrait role={question.kind === 'deep' ? 'explorer' : 'drill'} />
                <div>
                  <strong>{question.kind === 'deep' ? 'Cuttlebella Jones' : 'Sergeant Ink'}</strong>
                  <span>{question.kind === 'deep' ? 'expedition briefing' : 'pre-question briefing'}</span>
                </div>
              </div>
              <p>{question.briefing}</p>
            </div>

            <div className="prompt-box">
              <BookOpen size={19} />
              <div className="prompt-copy">
                <p className="question-prompt">{question.prompt}</p>
                {question.setup && question.setup.length > 0 && (
                  <div className="question-setup">
                    <strong>Setup</strong>
                    <ul>
                      {question.setup.map((line) => (
                        <li key={line}>{line}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <p className="field-note"><strong>Field note:</strong> {question.fieldNote}</p>

            <div className="question-tools" aria-label="Question tools">
              <div className="tool-card calculator-tool">
                <label htmlFor="calculator-input">
                  <Calculator size={16} />
                  Calculator
                </label>
                <input
                  id="calculator-input"
                  value={calculatorInput}
                  onChange={(event) => setCalculatorInput(event.target.value)}
                  placeholder="9 / (9 + 99)"
                  inputMode="decimal"
                />
                <output>{calculatorResult || 'Result appears here'}</output>
              </div>

              <div className="tool-card thoughts-tool">
                <label htmlFor="thoughts-input">
                  <Brain size={16} />
                  Thoughts
                </label>
                <textarea
                  id="thoughts-input"
                  value={thoughts[thoughtKey] ?? ''}
                  onChange={(event) => setThought(thoughtKey, event.target.value)}
                  placeholder="Write your scratch reasoning here..."
                  rows={4}
                />
              </div>
            </div>

            <div className="answers">
              {visibleAnswers.map((answer) => (
                <button
                  key={answer.id}
                  className={[
                    'answer',
                    selectedAnswerId === answer.id ? 'selected' : '',
                    selectedAnswerId && answer.correct ? 'correct' : '',
                    selectedAnswerId === answer.id && !answer.correct ? 'wrong' : '',
                  ].join(' ')}
                  onClick={() => choose(answer)}
                >
                  <span className="answer-label" title={answer.label}>{answer.label}</span>
                  {selectedAnswerId && answer.correct && <CheckCircle2 size={18} />}
                  {selectedAnswerId === answer.id && !answer.correct && <XCircle size={18} />}
                </button>
              ))}
            </div>

            <div className="actions">
              <button className="secondary" onClick={() => setShowHint(!showHint)}>
                <Sparkles size={16} /> Hint
              </button>
              <button className="secondary" onClick={askDifferently}>
                <ShieldQuestion size={16} /> Ask differently
              </button>
              <button className="secondary" onClick={resetQuestion}>
                <Repeat2 size={16} /> Reset
              </button>
              <button className="primary" disabled={!selectedAnswerId} onClick={nextQuestion}>
                {isCorrect ? 'Next question' : 'Back to map'}
              </button>
            </div>

            <AnimatePresence>
              {showHint && (
                <motion.div className="hint" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <div className="hint-speaker">
                    <SpeakerPortrait role="thinker" />
                    <div>
                      <strong>Sensei Cuttle says:</strong>
                      <p>{question.mentorHint}</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {selectedAnswer && (
                <motion.div className={`feedback ${isCorrect ? 'good' : 'bad'}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <div className="feedback-title">
                    {isCorrect ? (
                      <img className="feedback-character" src="/assets/fun_characters_transparent/elvis.png" alt="" />
                    ) : (
                      <img className="feedback-character feedback-character-sad" src="/assets/fun_characters_transparent/thought.png" alt="" />
                    )}
                    <div>
                      {isCorrect ? <Trophy size={19} /> : <ShieldQuestion size={19} />}
                      <h3>{isCorrect ? 'Correct. Tiny arm-flap salute.' : 'Interesting, but the logic leaks ink.'}</h3>
                    </div>
                  </div>

                  {!isCorrect && selectedAnswer.misconceptions && (
                    <motion.div className="misconceptions" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                      {selectedAnswer.misconceptions.map((item, itemIndex) => (
                        <div key={itemIndex} className="misconception">
                          <p><strong>Why this answer was tempting:</strong> {item.tempting}</p>
                          <p><strong>Where it breaks:</strong> {item.flaw}</p>
                          <p><strong>Better move:</strong> {item.reframe}</p>
                        </div>
                      ))}
                    </motion.div>
                  )}

                  <p className="solution"><strong>Worked solution:</strong> {question.solution}</p>

                  {!isCorrect && (
                    <div className="wrong-feedback-box">
                      <label htmlFor="wrong-answer-feedback">Penny for your thoughts</label>
                      <p>Tell us what you&apos;re thinking and we&apos;ll make improvements.</p>
                      <textarea
                        id="wrong-answer-feedback"
                        value={wrongAnswerFeedback[thoughtKey] ?? ''}
                        onChange={(event) => setWrongAnswerFeedback(thoughtKey, event.target.value)}
                        placeholder="What felt unclear, tempting, or annoying?"
                        rows={3}
                      />
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.article>
        </AnimatePresence>
      </section>

      <button
        className="app-back"
        onClick={() => setScreen('map')}
        type="button"
      >
        <ArrowLeft size={16} />
        Back to map
      </button>
    </main>
  )
}
