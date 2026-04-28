import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AgeGroup, StageDetail } from '../data/ageCatalog/types'

export type AppScreen = 'map' | 'lesson'
export type AppMode = 'daily' | 'practice' | 'doom' | 'podcast'

interface ProgressState {
  streak: number
  readiness: number
  completedToday: boolean
  solved: number[]
  lastVisit: string
  xp: number
  energy: number
}

interface AppState {
  // Navigation & UI State
  showWelcome: boolean
  showAudience: boolean
  screen: AppScreen
  mode: AppMode
  selectedTrack: string | null
  
  // Quiz Selection State
  selectedAge: AgeGroup
  selectedStageDetail: StageDetail | null
  selectedDiscipline: string

  // Progress State
  progress: ProgressState

  // Active Quiz State
  index: number
  selectedAnswerId: string | null
  showHint: boolean
  remixSeeds: Record<number, number>
  wordingModes: Record<number, number>
  answerShuffleSeed: number
  calculatorInput: string
  thoughts: Record<string, string> // key: `${questionId}-${remixSeed}`
  wrongAnswerFeedback: Record<string, string>

  // Actions
  setShowWelcome: (show: boolean) => void
  setShowAudience: (show: boolean) => void
  setScreen: (screen: AppScreen) => void
  setMode: (mode: AppMode) => void
  setSelectedTrack: (trackId: string | null) => void
  setSelectedAge: (age: AgeGroup) => void
  setSelectedStageDetail: (detail: StageDetail | null) => void
  setSelectedDiscipline: (discipline: string) => void
  
  setProgress: (updater: (current: ProgressState) => ProgressState) => void
  setIndex: (index: number | ((current: number) => number)) => void
  setSelectedAnswerId: (id: string | null) => void
  setShowHint: (show: boolean | ((current: boolean) => boolean)) => void
  setRemixSeed: (questionId: number, seed: number | ((current: number) => number)) => void
  setWordingMode: (questionId: number, mode: number | ((current: number) => number)) => void
  incrementAnswerShuffleSeed: () => void
  setCalculatorInput: (input: string) => void
  setThought: (key: string, thought: string) => void
  setWrongAnswerFeedback: (key: string, feedback: string) => void
  
  resetQuizState: () => void
  goHome: () => void
}

const todayKey = new Date().toISOString().slice(0, 10)

const initialState = {
  showWelcome: true,
  showAudience: false,
  screen: 'map' as AppScreen,
  mode: 'daily' as AppMode,
  selectedTrack: null,
  selectedAge: 'career' as AgeGroup,
  selectedStageDetail: null,
  selectedDiscipline: 'All',
  progress: {
    streak: 1,
    readiness: 18,
    completedToday: false,
    solved: [],
    lastVisit: todayKey,
    xp: 0,
    energy: 5,
  },
  index: 0,
  selectedAnswerId: null,
  showHint: false,
  remixSeeds: {},
  wordingModes: {},
  answerShuffleSeed: 0,
  calculatorInput: '',
  thoughts: {},
  wrongAnswerFeedback: {},
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      ...initialState,

      setShowWelcome: (show) => set({ showWelcome: show }),
      setShowAudience: (show) => set({ showAudience: show }),
      setScreen: (screen) => set({ screen }),
      setMode: (mode) => set({ mode }),
      setSelectedTrack: (trackId) => set({ selectedTrack: trackId }),
      setSelectedAge: (age) => set({ selectedAge: age }),
      setSelectedStageDetail: (detail) => set({ selectedStageDetail: detail }),
      setSelectedDiscipline: (discipline) => set({ selectedDiscipline: discipline }),

      setProgress: (updater) =>
        set((state) => ({
          progress: updater(state.progress),
        })),

      setIndex: (index) =>
        set((state) => ({
          index: typeof index === 'function' ? index(state.index) : index,
        })),

      setSelectedAnswerId: (id) => set({ selectedAnswerId: id }),
      
      setShowHint: (show) =>
        set((state) => ({
          showHint: typeof show === 'function' ? show(state.showHint) : show,
        })),

      setRemixSeed: (questionId, seed) =>
        set((state) => ({
          remixSeeds: {
            ...state.remixSeeds,
            [questionId]: typeof seed === 'function' ? seed(state.remixSeeds[questionId] ?? 0) : seed,
          },
        })),

      setWordingMode: (questionId, mode) =>
        set((state) => ({
          wordingModes: {
            ...state.wordingModes,
            [questionId]: typeof mode === 'function' ? mode(state.wordingModes[questionId] ?? 0) : mode,
          },
        })),

      incrementAnswerShuffleSeed: () =>
        set((state) => ({ answerShuffleSeed: state.answerShuffleSeed + 1 })),

      setCalculatorInput: (input) => set({ calculatorInput: input }),

      setThought: (key, thought) =>
        set((state) => ({
          thoughts: { ...state.thoughts, [key]: thought },
        })),

      setWrongAnswerFeedback: (key, feedback) =>
        set((state) => ({
          wrongAnswerFeedback: { ...state.wrongAnswerFeedback, [key]: feedback },
        })),

      resetQuizState: () =>
        set({
          selectedAnswerId: null,
          showHint: false,
          calculatorInput: '',
        }),

      goHome: () =>
        set({
          showWelcome: false,
          showAudience: false,
          selectedTrack: null,
          screen: 'map',
          selectedAnswerId: null,
          showHint: false,
        }),
    }),
    {
      name: 'floe-storage',
      partialize: (state) => ({
        progress: state.progress,
        selectedAge: state.selectedAge,
        selectedStageDetail: state.selectedStageDetail,
        thoughts: state.thoughts,
        remixSeeds: state.remixSeeds,
        wordingModes: state.wordingModes,
      }),
    }
  )
)
