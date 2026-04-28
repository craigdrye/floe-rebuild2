import { useEffect, useMemo, useState } from 'react'
import { useStore } from '../store/useStore'
import { allTracks } from '../lib/trackData'
import { starterQuestions } from '../data/starterQuestions'
import { 
  loadQuestionCatalog, 
  questionCatalogKeyForTrack
} from '../data/questionCatalog'
import type { QuestionCatalog } from '../data/questionCatalog'
import { 
  buildTrackQuiz, 
  normalizeQuestionCatalog, 
  remixQuestion, 
  rewordQuestion, 
  shuffledAnswers 
} from '../lib/quizRuntime'

const MAP_BACKGROUNDS = [
  '/assets/reef/reef-world-scroll_long1.png',
  '/assets/generated/map-backgrounds/ig_0e08c313e734bdf10169f02c6eca9481949b7d767a5b327704.png',
  '/assets/generated/map-backgrounds/ig_0e08c313e734bdf10169f02d5953848194aeb38fe20c770f9e.png',
  '/assets/generated/map-backgrounds/ig_0e08c313e734bdf10169f02e4675dc8194843b7795f77fe94f.png',
  '/assets/generated/map-backgrounds/ig_0e08c313e734bdf10169f02f47eb688194a01cd627bfbeb10f.png',
  '/assets/generated/map-backgrounds/ig_0e08c313e734bdf10169f0312af20881949ce13382f96408e8.png',
  '/assets/generated/map-backgrounds/ig_0e08c313e734bdf10169f0323697448194aa0e91cb4d2e4c3c.png',
  '/assets/generated/map-backgrounds/ig_0e08c313e734bdf10169f0358da7048194b3fa0a929da8ae69.png',
  '/assets/generated/map-backgrounds/ig_0e08c313e734bdf10169f036373d2081949a754408e196a5de.png',
  '/assets/generated/map-backgrounds/ig_0e08c313e734bdf10169f03705eb148194ab0c747f25d1a6eb.png',
  '/assets/generated/map-backgrounds/ig_0e08c313e734bdf10169f037d1c58c8194ae133ae1f3563a0b.png',
  '/assets/generated/map-backgrounds/ig_0e08c313e734bdf10169f0389dca98819496f0b904c36b2ec6.png',
  '/assets/generated/map-backgrounds/swamp-reef-map-v1.png'
]

function hashForAnswerCount(seed: string) {
  let hash = 0
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }
  return hash
}

export function useQuizData() {
  const { 
    selectedTrack, 
    mode, 
    index, 
    remixSeeds, 
    wordingModes, 
    answerShuffleSeed 
  } = useStore()
  
  const [loadedQuestionCatalogs, setLoadedQuestionCatalogs] = useState<Record<string, QuestionCatalog>>({})

  const selectedTrackInfo = allTracks.find((track) => track.id === selectedTrack) ?? allTracks[0]
  const selectedCatalogKey = selectedTrackInfo.id === 'quant' ? null : questionCatalogKeyForTrack(selectedTrackInfo.id, selectedTrackInfo.ageGroup)
  const selectedTrackCatalog = selectedCatalogKey ? loadedQuestionCatalogs[selectedCatalogKey] ?? null : null
  
  const isSelectedCatalogReady = selectedTrackInfo.id === 'quant' || selectedCatalogKey === null || selectedTrackCatalog !== null

  useEffect(() => {
    if (!selectedTrack || selectedTrackInfo.id === 'quant') return

    const catalogKey = questionCatalogKeyForTrack(selectedTrackInfo.id, selectedTrackInfo.ageGroup)
    if (!catalogKey || loadedQuestionCatalogs[catalogKey]) return

    let cancelled = false
    loadQuestionCatalog(catalogKey).then((catalog) => {
      if (cancelled) return
      setLoadedQuestionCatalogs((current) =>
        current[catalogKey] ? current : { ...current, [catalogKey]: normalizeQuestionCatalog(catalog) }
      )
    })

    return () => { cancelled = true }
  }, [loadedQuestionCatalogs, selectedTrack, selectedTrackInfo])

  const courseQuestions = useMemo(
    () => (isSelectedCatalogReady ? buildTrackQuiz(selectedTrackInfo, selectedTrackCatalog ?? {}, starterQuestions) : []),
    [isSelectedCatalogReady, selectedTrackCatalog, selectedTrackInfo]
  )

  const dailyQuestions = useMemo(() => courseQuestions.slice(0, 16), [courseQuestions])
  const activeSet = mode === 'daily' ? dailyQuestions : courseQuestions
  
  const baseQuestion = (activeSet.length ? activeSet : starterQuestions)[
    index % (activeSet.length ? activeSet.length : starterQuestions.length)
  ]
  
  const remixSeed = remixSeeds[baseQuestion.id] ?? 0
  const wordingMode = wordingModes[baseQuestion.id] ?? 0
  const question = rewordQuestion(remixQuestion(baseQuestion, remixSeed), wordingMode)
  
  const visibleAnswers = useMemo(
    () => {
      const shuffled = shuffledAnswers(question.answers, `${mode}-${baseQuestion.id}-${remixSeed}-${answerShuffleSeed}`)
      // Randomly show between 3 and 6 answers, always keeping the correct one
      const seed = hashForAnswerCount(`${baseQuestion.id}-${remixSeed}`)
      const count = 3 + (seed % 4) // 3, 4, 5, or 6
      if (shuffled.length <= count) return shuffled
      const correct = shuffled.filter(a => a.correct)
      const wrong = shuffled.filter(a => !a.correct)
      return [...correct, ...wrong.slice(0, count - correct.length)]
    },
    [answerShuffleSeed, baseQuestion.id, mode, question.answers, remixSeed]
  )

  // Map nodes for display (4 stages)
  const mapNodes = useMemo(() => {
    const QUESTIONS_PER_STAGE = 4
    const stages: typeof dailyQuestions[number][] = []
    for (let i = 0; i < 4 && i * QUESTIONS_PER_STAGE < dailyQuestions.length; i++) {
      stages.push(dailyQuestions[i * QUESTIONS_PER_STAGE])
    }
    return stages
  }, [dailyQuestions])

  // Select map background based on track ID
  const mapBackground = useMemo(() => {
    const seed = hashForAnswerCount(selectedTrackInfo.id)
    return MAP_BACKGROUNDS[seed % MAP_BACKGROUNDS.length]
  }, [selectedTrackInfo.id])

  return {
    selectedTrackInfo,
    isSelectedCatalogReady,
    courseQuestions,
    dailyQuestions,
    mapNodes,
    activeSet,
    baseQuestion,
    question,
    visibleAnswers,
    remixSeed,
    wordingMode,
    mapBackground
  }
}
