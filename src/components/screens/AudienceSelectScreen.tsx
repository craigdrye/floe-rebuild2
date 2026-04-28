import { useState, useEffect } from 'react'
import { ArrowLeft, GraduationCap, Briefcase, Sparkles } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { ageDetailOptions } from '../../data/ageCatalog'
import type { AgeGroup, StageDetail } from '../../data/ageCatalog'

export function AudienceSelectScreen() {
  const {
    setShowAudience,
    setShowWelcome,
    selectedAge,
    setSelectedAge,
    selectedStageDetail,
    setSelectedStageDetail,
    setSelectedDiscipline
  } = useStore()

  const [activeGroup, setActiveGroup] = useState<'kids' | 'adults' | null>(null)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    requestAnimationFrame(() => setMounted(true))
  }, [])

  const defaultStageDetail = (ageGroup: AgeGroup): StageDetail | null => {
    const details = ageDetailOptions[ageGroup]
    return details && details.length > 0 ? (details[0]?.id as StageDetail) : null
  }

  const handleSelect = (ageGroup: AgeGroup, group: 'kids' | 'adults') => {
    setSelectedAge(ageGroup)
    setActiveGroup(group)
    setSelectedStageDetail(defaultStageDetail(ageGroup))
    setSelectedDiscipline('All')
  }

  const kidsOptions: { id: AgeGroup; label: string; emoji: string }[] = [
    { id: 'preschool', label: 'Pre-school', emoji: '🐣' },
    { id: 'primary', label: 'Primary school', emoji: '🌱' },
    { id: 'high', label: 'High school', emoji: '🔬' },
    { id: 'university', label: 'University', emoji: '🎓' },
  ]

  const adultsOptions: { id: AgeGroup; label: string; emoji: string }[] = [
    { id: 'career-hopper', label: 'Career hopper', emoji: '🦘' },
    { id: 'career', label: 'Career', emoji: '💼' },
    { id: 'university', label: 'University', emoji: '🎓' },
    { id: 'nerd', label: 'Nerd', emoji: '🤓' },
  ]

  const hasStageDetails = ageDetailOptions[selectedAge] && ageDetailOptions[selectedAge]!.length > 0

  return (
    <main className={`audience-shell ${mounted ? 'mounted' : ''}`}>
      <div className="audience-container">
        <header className="audience-header">
          <p className="audience-eyebrow">Step 2 of 3</p>
          <h1 className="audience-title">Choose your adventure</h1>
          <p className="audience-subtitle">Pick a path that fits — you can always switch later.</p>
        </header>

        {/* Progress signup — compact, integrated */}
        <div className="audience-signup">
          <div className="audience-signup-inner">
            <label className="audience-field">
              <span>Email <small>(optional)</small></span>
              <input type="email" placeholder="name@example.com" />
            </label>
            <span className="audience-or">or</span>
            <label className="audience-field">
              <span>Username</span>
              <input type="text" placeholder="Anonymous username" />
            </label>
          </div>
        </div>

        {/* Two dramatic panels */}
        <div className="audience-panels">
          <div className={`audience-panel audience-panel-kids ${activeGroup === 'kids' ? 'panel-active' : ''}`}>
            <div className="panel-header">
              <span className="panel-icon panel-icon-kids"><GraduationCap size={22} /></span>
              <h2>Kids</h2>
            </div>
            <div className="panel-options">
              {kidsOptions.map((option) => (
                <button
                  key={`kids-${option.id}`}
                  className={`panel-option ${selectedAge === option.id && activeGroup === 'kids' ? 'option-active' : ''}`}
                  onClick={() => handleSelect(option.id, 'kids')}
                  type="button"
                >
                  <span className="option-emoji">{option.emoji}</span>
                  <span className="option-label">{option.label}</span>
                </button>
              ))}
            </div>
            {hasStageDetails && activeGroup === 'kids' && (
              <div className="panel-substage">
                {ageDetailOptions[selectedAge]!.map((option) => (
                  <button
                    key={option.id}
                    className={`substage-pill ${selectedStageDetail === option.id ? 'substage-active' : ''}`}
                    onClick={() => setSelectedStageDetail(option.id as StageDetail)}
                    type="button"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className={`audience-panel audience-panel-adults ${activeGroup === 'adults' ? 'panel-active' : ''}`}>
            <div className="panel-header">
              <span className="panel-icon panel-icon-adults"><Briefcase size={22} /></span>
              <h2>Adults</h2>
            </div>
            <div className="panel-options">
              {adultsOptions.map((option) => (
                <button
                  key={`adults-${option.id}`}
                  className={`panel-option ${selectedAge === option.id && activeGroup === 'adults' ? 'option-active' : ''}`}
                  onClick={() => handleSelect(option.id, 'adults')}
                  type="button"
                >
                  <span className="option-emoji">{option.emoji}</span>
                  <span className="option-label">{option.label}</span>
                </button>
              ))}
            </div>
            {hasStageDetails && activeGroup === 'adults' && (
              <div className="panel-substage">
                {ageDetailOptions[selectedAge]!.map((option) => (
                  <button
                    key={option.id}
                    className={`substage-pill ${selectedStageDetail === option.id ? 'substage-active' : ''}`}
                    onClick={() => setSelectedStageDetail(option.id as StageDetail)}
                    type="button"
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <button className="audience-cta" onClick={() => setShowAudience(false)}>
          <Sparkles size={18} />
          Continue
        </button>
      </div>

      <button
        className="audience-back"
        onClick={() => {
          setShowAudience(false)
          setShowWelcome(true)
        }}
        type="button"
      >
        <ArrowLeft size={16} />
        Back
      </button>
    </main>
  )
}
