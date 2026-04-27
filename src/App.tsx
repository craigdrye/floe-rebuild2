import { type ReactNode, useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import {
  Brain,
  BookOpen,
  Calculator,
  CheckCircle2,
  Code2,
  Compass,
  Headphones,
  FlaskConical,
  Flame,
  GraduationCap,
  Heart,
  House,
  LineChart,
  Map,
  Microscope,
  Repeat2,
  ShieldQuestion,
  Sparkles,
  Star,
  Swords,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react'
import './App.css'
import {
  ageDetailOptions,
  ageOptions,
  coreTrackSeeds,
  khanTrackGroups,
  stageBuckets,
  type AgeGroup,
  type IconKey,
  type StageDetail,
  type TrackSeed,
} from './data/ageCatalog'
import { buildTrackQuiz, normalizeQuestionCatalog, remixQuestion, rewordQuestion, shuffledAnswers } from './lib/quizRuntime'
import {
  loadQuestionCatalog,
  questionCatalogKeyForTrack,
  type Answer,
  type Question,
  type QuestionCatalog,
} from './data/questionCatalog'

type Role = 'mentor' | 'skeptic' | 'drill' | 'explorer'

type Track = {
  id: string
  title: string
  subtitle: string
  status: 'playable' | 'soon'
  accent: string
  discipline: string
  ageGroup: AgeGroup
  icon: ReactNode
  skills: string[]
}

const starterQuestions: Question[] = [
  {
    id: 1,
    kind: 'quick',
    topic: 'Game theory',
    chapter: 'Dockside Game Theory',
    title: 'Pirates, but make it corporate',
    briefing:
      'This is a backward-induction puzzle. You are not trying to make the fairest split; you are trying to find the cheapest proposal that the lead pirate can get approved.',
    setup: [
      'Five pirates must divide 100 gold coins.',
      'The pirates are numbered by seniority. Pirate 5 is the most senior and proposes first. Pirate 1 is the least senior.',
      'After pirate 5 proposes a split, all five pirates vote. Pirate 5 gets to vote for their own proposal.',
      'A proposal passes if at least half the pirates vote yes. With five pirates, that means pirate 5 needs three yes votes total.',
      'If pirate 5 fails to get three yes votes, pirate 5 is fed to the sharks. Then pirate 4 becomes the most senior remaining pirate and makes a new proposal under the same rules.',
      'A pirate votes yes only if the offer is better than what they expect to get after rejecting the proposal. If the money is tied, they prefer the proposer to be fed to the sharks.',
    ],
    prompt:
      'What should pirate 5 offer in the very first proposal, assuming pirate 5 wants the proposal to pass and wants to keep as many coins as possible?',
    fieldNote:
      'The key question is: what does each lower pirate get if pirate 5 is fed to the sharks? Pirate 5 only needs to beat that fallback for two other pirates, because pirate 5 already supplies one yes vote.',
    mentorHint:
      'Pirate 5 already votes yes for their own plan, so they need exactly two more yes votes. Work out who gets zero coins if pirate 5 is fed to the sharks.',
    xp: 12,
    answers: [
      {
        id: 'a',
        label: 'Pirate 5 keeps 98; pirates 1 and 3 get 1 each; pirates 2 and 4 get 0',
        correct: true,
      },
      {
        id: 'b',
        label: 'Pirate 5 keeps 96; pirates 1, 2, 3, and 4 each get 1',
        correct: false,
        misconceptions: [
          {
            tempting:
              'This feels democratic and avoids making anyone salty enough to start a tiny maritime coup.',
            flaw:
              'Pirate 5 does not need everyone. With five pirates, three yes votes pass, and pirate 5 already supplies one of those votes.',
            reframe:
              'Pirate 5 only needs two more yes votes. In the four-pirate fallback, pirates 1 and 3 get zero, so one coin each is enough.',
          },
          {
            tempting:
              'Spreading coins around feels safer because unhappy pirates are dangerous.',
            flaw:
              'The rules make pirates rational vote calculators, not workplace culture ambassadors.',
            reframe:
              'Compare each pirate to their fallback payoff. If the offer beats that payoff, they vote yes.',
          },
        ],
      },
      {
        id: 'c',
        label: 'Pirate 5 keeps 99; pirate 4 gets 1; everyone else gets 0',
        correct: false,
        misconceptions: [
          {
            tempting:
              'Pirate 4 is the next most senior, so it feels natural to buy off the person closest to power.',
            flaw:
              'If pirate 5 is fed to the sharks, pirate 4 becomes proposer and can keep 99 coins in the four-pirate game. One coin is much worse than that.',
            reframe:
              'The next proposer is expensive to buy. Pirate 5 should buy pirates whose fallback is zero.',
          },
        ],
      },
      {
        id: 'd',
        label: 'No proposal can pass; pirate 5 is fed to the sharks',
        correct: false,
        misconceptions: [
          {
            tempting:
              'The lower pirates can always choose chaos and hope to do better in the next round.',
            flaw:
              'Some pirates do worse if pirate 5 is fed to the sharks. In the next round, pirates 1 and 3 get zero, so one coin is enough to win their votes.',
            reframe:
              'Voting no is only leverage when the fallback beats the current offer.',
          },
        ],
      },
    ],
    solution:
      'Work backward one step. If pirate 5 is fed to the sharks, the four-pirate outcome is: pirate 4 keeps 99, pirate 2 gets 1, and pirates 1 and 3 get 0. Pirate 5 needs two yes votes besides their own. The cheapest voters are pirates 1 and 3, because each will accept 1 coin instead of getting 0 in the fallback. So pirate 5 proposes: 98 for pirate 5, 1 for pirate 1, 1 for pirate 3, and 0 for pirates 2 and 4.',
  },
  {
    id: 2,
    kind: 'quick',
    topic: 'Probability',
    chapter: 'Base Rate Swamp',
    title: 'Bayes in a trench coat',
    briefing:
      'This is the classic Bayes interview trap from the quant guide: a test sounds very accurate, but the event is rare. The question is not how often the test works; it is who is inside the group of people who tested positive.',
    setup: [
      'Use a concrete crowd of 1,000 people. That makes the percentages easier to see.',
      'Only 1% actually have the event, so 10 people have it and 990 people do not.',
      'The test is 90% sensitive. That means it correctly flags 90% of the 10 true cases, so about 9 true cases test positive.',
      'The test is 90% specific. That means 10% of the 990 people without the event still get a false positive, so about 99 non-cases test positive.',
      'Now focus only on the people who tested positive: 9 true positives plus 99 false positives.',
    ],
    prompt:
      'If you are randomly chosen from the positive-test group, roughly what is the probability you are one of the true cases?',
    fieldNote:
      'The trap is confusing P(positive test | event), which is 90%, with P(event | positive test), which is much smaller because false positives come from a much larger group.',
    mentorHint:
      'Do not start with the 90% test accuracy number. Start with the positive bucket: 9 true positives and 99 false positives.',
    xp: 10,
    answers: [
      { id: 'a', label: 'About 90%', correct: false, misconceptions: [
        {
          tempting: 'The test is 90% accurate, so a positive result sounds almost definitive.',
          flaw: 'Base rates are doing the spooky background music here. False positives from the large healthy group swamp true positives.',
          reframe: 'Out of 1,000 people, about 9 true positives and 99 false positives appear. That is 9 out of 108 positives.',
        },
      ] },
      { id: 'b', label: 'About 50%', correct: false, misconceptions: [
        {
          tempting: 'A positive result and rare base rate seem to cancel into uncertainty.',
          flaw: 'They do not cancel evenly. The false positive pool is still much larger.',
          reframe: 'Calculate the actual positive bucket: 9 true positives versus 99 false positives.',
        },
      ] },
      { id: 'c', label: 'About 8%', correct: true },
      { id: 'd', label: 'About 1%', correct: false, misconceptions: [
        {
          tempting: 'The event is rare, so maybe the test barely moves the probability.',
          flaw: 'The test does move the probability a lot: from 1% to about 8%. Just not to 90%.',
          reframe: 'Positive evidence matters, but base rates decide how much it matters.',
        },
      ] },
    ],
    solution:
      'In 1,000 people, 10 have the event and 990 do not. The test catches 90% of the 10 true cases, giving 9 true positives. It falsely flags 10% of the 990 non-cases, giving 99 false positives. So among all positive tests there are 9 + 99 = 108 positives, but only 9 are real cases. P(event | positive) = 9 / 108, about 8.3%.',
  },
  {
    id: 3,
    kind: 'quick',
    topic: 'Expected value',
    chapter: 'Rain Desk',
    title: 'Umbrella EV, because markets are wet',
    briefing:
      'Sergeant Ink has shoved you onto the wettest trading floor in the sea. The instrument is simple, the weather is rude, and the spreadsheet is pretending not to judge you.',
    setup: [
      'A trader is considering a simple one-period bet tied to the weather.',
      'If it rains, the trader loses $100.',
      'If it does not rain, the trader gains $20.',
      'The probability of rain is 30%, so the probability of no rain is 70%.',
    ],
    prompt:
      'What is the expected payoff of the trade?',
    fieldNote:
      'Expected value is not the most common outcome. It is the long-run average if you could repeat the bet many times.',
    mentorHint:
      'Weight each outcome by its probability, then add.',
    xp: 10,
    answers: [
      { id: 'a', label: '-$10', correct: false, misconceptions: [
        {
          tempting: 'This averages the two dollar amounts and gives a rough downside feel.',
          flaw: 'Expected value is probability-weighted. A 30% bad event and 70% good event are not equal roommates.',
          reframe: 'Compute 0.3 x -100 plus 0.7 x 20.',
        },
      ] },
      { id: 'b', label: '-$16', correct: true },
      { id: 'c', label: '+$20', correct: false, misconceptions: [
        {
          tempting: 'The no-rain scenario is more likely, and +$20 is the common outcome.',
          flaw: 'The rare loss is five times larger than the gain. It still dominates the average.',
          reframe: 'Common does not mean profitable. Expected value cares about size and probability.',
        },
      ] },
      { id: 'd', label: '+$14', correct: false, misconceptions: [
        {
          tempting: 'This accounts for the 70% chance of earning $20 but forgets the rainy downside.',
          flaw: 'Ignoring the loss leg is how spreadsheets become crime scenes.',
          reframe: 'Include every mutually exclusive outcome in the weighted sum.',
        },
      ] },
    ],
    solution:
      'Expected payoff = 0.3(-100) + 0.7(20) = -30 + 14 = -16 dollars.',
  },
  {
    id: 4,
    kind: 'deep',
    topic: 'Game theory',
    chapter: 'Boss Puzzle Lagoon',
    title: 'Tiger island: HR has declined comment',
    briefing:
      'Cuttlebella Jones has dragged the team to an island with one sheep, one hundred tigers, and absolutely no functioning risk committee. This is the boss fight: same induction muscle, stranger costume.',
    setup: [
      'There are 100 rational tigers and exactly one sheep on an island.',
      'Any tiger may choose to eat the sheep, but a tiger that eats the sheep immediately turns into a sheep.',
      'All tigers prefer eating sheep to eating grass, but they care more about survival than about getting a sheep meal.',
      'Every tiger knows the others are perfectly rational and can reason all the way forward.',
    ],
    prompt:
      'Under those rules, will the sheep eventually be eaten?',
    fieldNote:
      'The trap is thinking “more tigers means more danger.” The right question is whether one tiger is safe after it changes the game state.',
    mentorHint:
      'Solve n = 1, 2, 3, 4 first. The safety of eating flips every time you add one tiger.',
    xp: 22,
    answers: [
      { id: 'a', label: 'Yes, because any tiger would rather eat sheep than grass', correct: false, misconceptions: [
        {
          tempting: 'The preference for sheep sounds like it should trigger immediate lunch.',
          flaw: 'Survival is ranked above food preference. A tiger will not become tomorrow’s snack for a nicer dinner today.',
          reframe: 'Ask whether the tiger is safe after transforming, not whether sheep tastes better.',
        },
      ] },
      { id: 'b', label: 'No, because 100 is even', correct: true },
      { id: 'c', label: 'Yes, because with many tigers someone will take the risk', correct: false, misconceptions: [
        {
          tempting: 'Large groups feel unstable. Surely one reckless tiger YOLOs the wool buffet.',
          flaw: 'The tigers are perfectly rational, so nobody takes a survival-negative risk.',
          reframe: 'The group size only matters through backward induction. Odd means eat; even means do not eat.',
        },
      ] },
      { id: 'd', label: 'No for every number above 3', correct: false, misconceptions: [
        {
          tempting: 'More tigers seems like more danger for any tiger who becomes a sheep.',
          flaw: 'With five tigers, eating leaves four tigers, and four-tiger islands are safe for sheep.',
          reframe: 'The pattern alternates forever: 1 eat, 2 safe, 3 eat, 4 safe, 5 eat.',
        },
      ] },
    ],
    solution:
      'With one tiger, it eats. With two, neither eats because the eater becomes sheep and is eaten. With three, eating leaves two tigers, where sheep is safe, so one eats. The logic alternates. Since 100 is even, the sheep is not eaten.',
  },
  {
    id: 5,
    kind: 'quick',
    topic: 'Statistics',
    chapter: 'Regression Dojo',
    title: 'Regression myth banished by algebra',
    briefing:
      'Sensei Cuttle opens the regression dojo. On the wall: one projection diagram, one suspiciously intense whiteboard marker, and one rule: geometry before incantation.',
    setup: [
      'Consider ordinary least squares with a design matrix X that includes an intercept term.',
      'The fitted values are the projection of y onto the column space of X.',
      'The residual vector is the difference between the observed vector y and the fitted values.',
    ],
    prompt:
      'Why are the residuals orthogonal to the fitted values in this setup?',
    fieldNote:
      'Interviewers like this because it distinguishes memorized regression words from the projection picture underneath OLS.',
    mentorHint:
      'OLS projects y onto the column space of X. The residual is what is left after projection.',
    xp: 14,
    answers: [
      { id: 'a', label: 'Because residuals are always normally distributed', correct: false, misconceptions: [
        {
          tempting: 'Normality is often discussed near regression, so it sounds like the magic ingredient.',
          flaw: 'OLS orthogonality is algebraic. It does not require normally distributed errors.',
          reframe: 'The normal equations give X^T e = 0, and fitted values live in the span of X.',
        },
      ] },
      { id: 'b', label: 'Because OLS minimizes absolute error', correct: false, misconceptions: [
        {
          tempting: 'Minimizing error sounds broadly right.',
          flaw: 'OLS minimizes squared error, not absolute error. That squared objective creates the normal equations.',
          reframe: 'Different loss functions have different geometry. Squared loss gives projection.',
        },
      ] },
      { id: 'c', label: 'Because the residual vector is orthogonal to the column space of X', correct: true },
      { id: 'd', label: 'Because the intercept absorbs all model bias', correct: false, misconceptions: [
        {
          tempting: 'The intercept does force residuals to sum to zero, which feels close.',
          flaw: 'Zero-sum residuals are only one part. Orthogonality to fitted values follows from all regressors via X^T e = 0.',
          reframe: 'Think projection geometry: fitted values are in the model space; residuals point perpendicular to it.',
        },
      ] },
    ],
    solution:
      'OLS solves X^T(y - X beta) = 0. The fitted vector X beta lies in the column space of X, and the residual y - X beta is orthogonal to that space, so residuals are orthogonal to fitted values.',
  },
]

const iconForKey: Record<IconKey, ReactNode> = {
  brain: <Brain size={24} />,
  book: <BookOpen size={24} />,
  calculator: <Calculator size={24} />,
  code: <Code2 size={24} />,
  compass: <Compass size={24} />,
  flask: <FlaskConical size={24} />,
  'graduation-cap': <GraduationCap size={24} />,
  heart: <Heart size={24} />,
  'line-chart': <LineChart size={24} />,
  map: <Map size={24} />,
  microscope: <Microscope size={24} />,
  shield: <ShieldQuestion size={24} />,
  sparkles: <Sparkles size={24} />,
  star: <Star size={24} />,
  swords: <Swords size={24} />,
  target: <Target size={24} />,
}

function materializeTrack(seed: TrackSeed): Track {
  return {
    ...seed,
    icon: iconForKey[seed.icon],
  }
}

const roles: Record<Role, { name: string; title: string; line: string; icon: ReactNode }> = {
  mentor: {
    name: 'Sensei Cuttle',
    title: 'Karate mentor',
    line: 'Breathe in. Backward induction out.',
    icon: <GraduationCap size={18} />,
  },
  skeptic: {
    name: 'Socracuttle',
    title: 'Socratic nuisance',
    line: 'A wrong answer can still have excellent cheekbones.',
    icon: <ShieldQuestion size={18} />,
  },
  drill: {
    name: 'Sergeant Ink',
    title: 'Drill instructor',
    line: 'Three quick reps, one boss fight. No crying into the calculator.',
    icon: <Swords size={18} />,
  },
  explorer: {
    name: 'Cuttlebella Jones',
    title: 'Career explorer',
    line: 'Today: quant waters. Later: the whole career shelf.',
    icon: <Compass size={18} />,
  },
}

const todayKey = new Date().toISOString().slice(0, 10)

const dailyQuotes = [
  {
    quote: 'Day by day, we trade confusion for momentum, drift with direction. For the thinkerers, the tinkerers. Lets do this!',
    author: 'Floe Cuttle',
    year: '2026',
  },
]

function slugifyTrackId(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function subtitleForKhanTrack(title: string) {
  const lower = title.toLowerCase()

  if (lower.includes('illustrative mathematics')) {
    return 'Ratios, equations, geometry, and middle-school problem solving.'
  }
  if (lower.includes('eureka math foundations')) {
    return 'Core arithmetic, fractions, place value, and clean problem-solving habits.'
  }
  if (lower.includes('eureka math 3rd') || lower.includes('eureka math 3rd – 8th') || lower.includes('eureka math 3rd-8th')) {
    return 'A broad mix of school-math fluency, word problems, and number sense.'
  }
  if (lower.includes('eureka math algebra i')) {
    return 'Expressions, equations, linear graphs, and algebra foundations.'
  }
  if (lower.includes('eureka math geometry')) {
    return 'Angles, triangles, circles, proofs, and visual reasoning.'
  }
  if (lower.includes('eureka math algebra ii')) {
    return 'Functions, quadratics, exponents, logs, and algebraic modeling.'
  }
  if (lower.includes('eureka math precalculus')) {
    return 'Advanced functions, trig, sequences, and pre-calculus fluency.'
  }
  if (lower.includes('world history project - origins')) {
    return 'Civilizations, trade, empires, belief systems, and long-run change.'
  }
  if (lower.includes('world history project - 1750')) {
    return 'Industrialization, empire, war, decolonization, and the modern world.'
  }
  if (lower.includes('high school biology - ngss')) {
    return 'Cells, ecosystems, genetics, evolution, and evidence-based biology.'
  }
  if (lower.includes('high school physics - ngss')) {
    return 'Forces, motion, energy, waves, circuits, and physical systems.'
  }
  if (/class\s+[1-6]\s+math/.test(lower)) {
    return 'School-math foundations with steady number sense and step-by-step confidence.'
  }
  if (/class\s+(7|8|9|10)\s+math/.test(lower)) {
    return 'School-math practice across algebra, geometry, and exam-style reasoning.'
  }
  if (/class\s+(11|12)\s+math/.test(lower)) {
    return 'Advanced school mathematics with functions, calculus, probability, and rigor.'
  }
  if (lower.includes('algebra')) {
    return 'Expressions, equations, graphs, and algebraic reasoning.'
  }
  if (lower.includes('geometry')) {
    return 'Shapes, angles, proofs, coordinates, and spatial reasoning.'
  }
  if (lower.includes('trigonometry')) {
    return 'Angles, ratios, identities, and triangle-based reasoning.'
  }
  if (lower.includes('statistics')) {
    return 'Data, distributions, inference, and reading numerical evidence clearly.'
  }
  if (lower.includes('precalculus')) {
    return 'Functions, trig, sequences, and the bridge into calculus.'
  }
  if (lower.includes('calculus')) {
    return 'Limits, derivatives, integrals, and curve-based reasoning.'
  }
  if (lower.includes('biology')) {
    return 'Cells, systems, inheritance, and how living things actually work.'
  }
  if (lower.includes('chemistry')) {
    return 'Particles, reactions, bonding, stoichiometry, and chemical patterns.'
  }
  if (lower.includes('physics')) {
    return 'Motion, forces, energy, and getting the units right.'
  }
  if (lower.includes('history')) {
    return 'Causes, consequences, context, and reading the past without bluffing.'
  }
  if (lower.includes('government') || lower.includes('civics') || lower.includes('constitution')) {
    return 'Institutions, rights, power, and how public systems actually work.'
  }
  if (lower.includes('economics') || lower.includes('finance')) {
    return 'Incentives, markets, tradeoffs, and the math hiding behind money.'
  }
  if (lower.includes('computer') || lower.includes('coding') || lower.includes('python') || lower.includes('internet')) {
    return 'Programming, logic, systems, and computational thinking without the fluff.'
  }
  if (lower.includes('reading') || lower.includes('grammar') || lower.includes('ela')) {
    return 'Reading, vocabulary, grammar, and making sense of what the text is doing.'
  }
  if (lower.includes('sat') || lower.includes('lsat') || lower.includes('mcat')) {
    return 'Timed prep, pattern recognition, and cleaner exam decisions under pressure.'
  }
  if (lower.includes('khan kids') || lower.includes('early math')) {
    return 'Foundational practice for early learners, built around simple wins and repetition.'
  }

  return `Quiz pack for ${title.toLowerCase()}.`
}

function buildKhanStyleTracks() {
  const seen = new Set<string>()
  const tracksFromGroups: Track[] = []

  for (const group of khanTrackGroups) {
    for (const title of group.titles) {
      const key = title.trim().toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)

      tracksFromGroups.push({
        id: `khan-${slugifyTrackId(title)}`,
        title,
        subtitle: subtitleForKhanTrack(title),
        status: 'playable',
        accent: group.accent,
        discipline: group.discipline,
        ageGroup: group.ageGroup,
        icon: iconForKey[group.icon],
        skills: group.skills,
      })
    }
  }

  return tracksFromGroups
}

const khanQuizTracks = buildKhanStyleTracks()
const coreTracks: Track[] = coreTrackSeeds.map(materializeTrack)
const tracks: Track[] = [...coreTracks, ...khanQuizTracks]

function defaultStageDetail(ageGroup: AgeGroup): StageDetail {
  if (ageGroup === 'career') return null
  return ageDetailOptions[ageGroup][0]?.id ?? null
}

function trackMatchesStageDetail(track: Track, detail: StageDetail) {
  if (!detail) return true
  const stageBucket = stageBuckets[detail]
  return stageBucket ? stageBucket.includes(track.title) : true
}

const welcomeCharacters = [
  '/assets/welcome/welcome-cuttlefish-rainbow.png',
  '/assets/welcome/welcome-cuttlefish-sensei.png',
  '/assets/welcome/welcome-cuttlefish-socrates.png',
  '/assets/welcome/welcome-cuttlefish-drill.png',
  '/assets/welcome/welcome-cuttlefish-explorer.png',
]

const welcomeLines = [
  'Pick a thing, wobble bravely into it, and let the little reef of questions become a route.',
  'Choose a strange new skill, paddle into the fog, and let each question put another plank under your feet.',
  'Start with one slippery idea, give it a tiny helmet, and march it across the reef one answer at a time.',
  'Find the thing that keeps tapping on the glass, then follow it until the scary bits become stepping stones.',
  'Bring your confusion. We will teach it to swim, build it a dock, and eventually make it useful.',
  'Pick a path, make a mess, learn the current, and let Floe turn the splashy bits into progress.',
]

function loadWelcomeCharacter() {
  const saved = window.localStorage.getItem('floe-welcome-character')
  const nextIndex = saved ? (Number(saved) + 1) % welcomeCharacters.length : 0
  window.localStorage.setItem('floe-welcome-character', String(nextIndex))
  return welcomeCharacters[nextIndex]
}

function loadWelcomeLine() {
  return welcomeLines[Math.floor(Math.random() * welcomeLines.length)]
}

const quantReferenceGuide = '/assets/reference-guides/quant-finance-interviews.pdf'
const showLocalReferenceGuide = import.meta.env.DEV

const mapScenery = ['Dock', 'Swamp', 'Rain desk', 'Lagoon'] as const

const mapLocationOptions: Record<(typeof mapScenery)[number], string[]> = {
  Dock: [
    '/assets/map-locations/transparent/sheet1-06.png',
    '/assets/map-locations/transparent/sheet2-05.png',
    '/assets/map-locations/transparent/sheet2-08.png',
  ],
  Swamp: [
    '/assets/map-locations/transparent/sheet1-07.png',
    '/assets/map-locations/transparent/sheet2-06.png',
    '/assets/map-locations/transparent/sheet2-07.png',
  ],
  'Rain desk': [
    '/assets/map-locations/transparent/sheet1-08.png',
    '/assets/map-locations/transparent/sheet2-02.png',
    '/assets/map-locations/transparent/sheet2-03.png',
  ],
  Lagoon: [
    '/assets/map-locations/transparent/sheet1-09.png',
    '/assets/map-locations/transparent/sheet2-01.png',
    '/assets/map-locations/transparent/sheet2-04.png',
  ],
}

function loadProgress() {
  const saved = window.localStorage.getItem('octopath-progress')
  if (!saved) return { streak: 1, readiness: 18, completedToday: false, solved: [] as number[], lastVisit: todayKey, xp: 0, energy: 5 }
  try {
    return JSON.parse(saved) as {
      streak: number
      readiness: number
      completedToday: boolean
      solved: number[]
      lastVisit: string
      xp?: number
      energy?: number
    }
  } catch {
    return { streak: 1, readiness: 18, completedToday: false, solved: [] as number[], lastVisit: todayKey, xp: 0, energy: 5 }
  }
}

function Cuttlefish({ mood }: { mood: 'neutral' | 'thinking' | 'win' | 'oops' }) {
  return (
    <motion.div
      className={`cuttlefish ${mood}`}
      animate={{ y: [0, -4, 0], rotate: mood === 'oops' ? [-2, 2, -1, 0] : 0 }}
      transition={{ duration: mood === 'oops' ? 0.35 : 3, repeat: mood === 'oops' ? 0 : Infinity }}
      aria-hidden="true"
    >
      <picture>
        <source srcSet="/assets/cuttlefish/all-variants.webp" type="image/webp" />
        <img src="/assets/cuttlefish/all-variants.gif" alt="" />
      </picture>
    </motion.div>
  )
}

function SpeakerPortrait({ role }: { role: 'drill' | 'explorer' | 'mentor' }) {
  const src = {
    drill: '/assets/cuttlefish/all-variants-normalized/07.png',
    explorer: '/assets/cuttlefish/all-variants-normalized/18.png',
    mentor: '/assets/cuttlefish/all-variants-normalized/23.png',
  }[role]

  return <img className="speaker-portrait" src={src} alt="" aria-hidden="true" />
}

function StaticMascot({ src }: { src: string }) {
  return <img className="static-cuttlefish" src={src} alt="" aria-hidden="true" />
}

function calculateExpression(expression: string) {
  const trimmed = expression.trim()
  if (!trimmed) return ''

  const normalized = trimmed.replace(/×/g, '*').replace(/÷/g, '/').replace(/\^/g, '**')
  if (!/^[\d\s+\-*/().%]+$/.test(normalized)) return 'Use numbers and + - * / only'

  try {
    const result = Function(`"use strict"; return (${normalized})`)()
    return Number.isFinite(result) ? String(Math.round(result * 10000) / 10000) : 'No finite result'
  } catch {
    return 'Check the expression'
  }
}

let audioContext: AudioContext | null = null

function getAudioContext() {
  audioContext ??= new AudioContext()
  return audioContext
}

function playTone(frequency: number, start: number, duration: number, volume = 0.08, type: OscillatorType = 'sine') {
  const context = getAudioContext()
  const oscillator = context.createOscillator()
  const gain = context.createGain()

  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, start)
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)

  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start(start)
  oscillator.stop(start + duration + 0.03)
}

function playSuccessSound() {
  const context = getAudioContext()
  const now = context.currentTime
  playTone(523.25, now, 0.13, 0.06)
  playTone(659.25, now + 0.09, 0.13, 0.065)
  playTone(783.99, now + 0.18, 0.18, 0.075)
}

function playWrongSound() {
  const context = getAudioContext()
  const now = context.currentTime
  const sounds = [
    () => {
      playTone(220, now, 0.09, 0.055, 'square')
      playTone(146.83, now + 0.1, 0.16, 0.06, 'sawtooth')
    },
    () => {
      playTone(180, now, 0.05, 0.05, 'triangle')
      playTone(160, now + 0.06, 0.05, 0.05, 'triangle')
      playTone(140, now + 0.12, 0.1, 0.05, 'triangle')
    },
    () => {
      playTone(98, now, 0.18, 0.06, 'sawtooth')
      playTone(123.47, now + 0.03, 0.14, 0.035, 'square')
    },
    () => {
      playTone(330, now, 0.06, 0.045, 'square')
      playTone(247, now + 0.08, 0.06, 0.045, 'square')
      playTone(185, now + 0.16, 0.12, 0.045, 'square')
    },
    () => {
      playTone(261.63, now, 0.07, 0.05, 'triangle')
      playTone(207.65, now + 0.07, 0.07, 0.05, 'triangle')
      playTone(164.81, now + 0.14, 0.12, 0.05, 'triangle')
    },
    () => {
      playTone(392, now, 0.04, 0.04, 'square')
      playTone(196, now + 0.05, 0.16, 0.05, 'square')
    },
    () => {
      playTone(110, now, 0.08, 0.05, 'sawtooth')
      playTone(116.54, now + 0.08, 0.08, 0.045, 'sawtooth')
      playTone(103.83, now + 0.16, 0.12, 0.04, 'sawtooth')
    },
    () => {
      playTone(277.18, now, 0.05, 0.05, 'triangle')
      playTone(138.59, now + 0.07, 0.2, 0.055, 'sawtooth')
    },
  ]

  sounds[Math.floor(Math.random() * sounds.length)]()
}

function App() {
  const [progress, setProgress] = useState(loadProgress)
  const [mode, setMode] = useState<'daily' | 'practice' | 'doom' | 'podcast'>('daily')
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null)
  const [showWelcome, setShowWelcome] = useState(true)
  const [welcomeCharacter] = useState(loadWelcomeCharacter)
  const [welcomeLine] = useState(loadWelcomeLine)
  const [selectedAge, setSelectedAge] = useState<AgeGroup>('career')
  const [selectedStageDetail, setSelectedStageDetail] = useState<StageDetail>(null)
  const [selectedDiscipline, setSelectedDiscipline] = useState('All')
  const [screen, setScreen] = useState<'map' | 'lesson'>('map')
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [remixSeeds, setRemixSeeds] = useState<Record<number, number>>({})
  const [answerShuffleSeed, setAnswerShuffleSeed] = useState(0)
  const [wordingModes, setWordingModes] = useState<Record<number, number>>({})
  const [calculatorInput, setCalculatorInput] = useState('')
  const [thoughts, setThoughts] = useState<Record<string, string>>({})
  const [wrongAnswerFeedback, setWrongAnswerFeedback] = useState<Record<string, string>>({})
  const [loadedQuestionCatalogs, setLoadedQuestionCatalogs] = useState<Record<string, QuestionCatalog>>({})

  const selectedTrackInfo = tracks.find((track) => track.id === selectedTrack) ?? tracks[0]
  const selectedCatalogKey =
    selectedTrackInfo.id === 'quant' ? null : questionCatalogKeyForTrack(selectedTrackInfo.id, selectedTrackInfo.ageGroup)
  const selectedTrackCatalog = selectedCatalogKey ? loadedQuestionCatalogs[selectedCatalogKey] ?? null : null
  const isSelectedCatalogReady =
    selectedTrackInfo.id === 'quant' || selectedCatalogKey === null || selectedTrackCatalog !== null
  const courseQuestions = useMemo(
    () => (isSelectedCatalogReady ? buildTrackQuiz(selectedTrackInfo, selectedTrackCatalog ?? {}, starterQuestions) : []),
    [isSelectedCatalogReady, selectedTrackCatalog, selectedTrackInfo],
  )
  const dailyQuestions = useMemo(() => courseQuestions.slice(0, 4), [courseQuestions])
  const activeSet = mode === 'daily' ? dailyQuestions : courseQuestions
  const baseQuestion =
    (activeSet.length ? activeSet : starterQuestions)[
      index % (activeSet.length ? activeSet.length : starterQuestions.length)
    ]
  const remixSeed = remixSeeds[baseQuestion.id] ?? 0
  const wordingMode = wordingModes[baseQuestion.id] ?? 0
  const question = rewordQuestion(remixQuestion(baseQuestion, remixSeed), wordingMode)
  const thoughtKey = `${baseQuestion.id}-${remixSeed}`
  const calculatorResult = useMemo(() => calculateExpression(calculatorInput), [calculatorInput])
  const visibleAnswers = useMemo(
    () => shuffledAnswers(question.answers, `${mode}-${baseQuestion.id}-${remixSeed}-${answerShuffleSeed}`),
    [answerShuffleSeed, baseQuestion.id, mode, question.answers, remixSeed],
  )
  const selectedAnswer = question.answers.find((answer) => answer.id === selected)
  const isCorrect = selectedAnswer?.correct
  const completedCount = progress.solved.filter((id) => dailyQuestions.some((q) => q.id === id)).length
  const currentEnergy = progress.energy ?? 5
  const currentXp = progress.xp ?? 0
  const ageFilteredTracks = tracks.filter(
    (track) => track.ageGroup === selectedAge && trackMatchesStageDetail(track, selectedStageDetail),
  )
  const visibleTracks = ageFilteredTracks.filter((track) =>
    selectedDiscipline === 'All' ? true : track.discipline === selectedDiscipline,
  )
  const ageDisciplines = ['All', ...Array.from(new Set(ageFilteredTracks.map((track) => track.discipline)))]
  const todayMapLocations = useMemo(
    () =>
      mapScenery.map((place) => {
        const options = mapLocationOptions[place]
        return options[Math.floor(Math.random() * options.length)]
      }),
    [],
  )

  useEffect(() => {
    document.title = 'Floe'
  }, [])

  useEffect(() => {
    document.body.classList.toggle('menu-mode', !showWelcome)

    return () => {
      document.body.classList.remove('menu-mode')
    }
  }, [showWelcome])

  useEffect(() => {
    if (!selectedTrack || selectedTrackInfo.id === 'quant') return

    const catalogKey = questionCatalogKeyForTrack(selectedTrackInfo.id, selectedTrackInfo.ageGroup)
    if (!catalogKey || loadedQuestionCatalogs[catalogKey]) return

    let cancelled = false

    loadQuestionCatalog(catalogKey).then((catalog) => {
      if (cancelled) return
      setLoadedQuestionCatalogs((current) =>
        current[catalogKey] ? current : { ...current, [catalogKey]: normalizeQuestionCatalog(catalog) },
      )
    })

    return () => {
      cancelled = true
    }
  }, [loadedQuestionCatalogs, selectedTrack, selectedTrackInfo])

  useEffect(() => {
    window.localStorage.setItem('octopath-progress', JSON.stringify(progress))
  }, [progress])

  useEffect(() => {
    setCalculatorInput('')
  }, [baseQuestion.id, remixSeed])

  function choose(answer: Answer) {
    if (selected) return
    setSelected(answer.id)

    if (answer.correct) {
      playSuccessSound()
      const firstSolve = !progress.solved.includes(question.id)
      setProgress((current) => ({
        ...current,
        readiness: Math.min(100, current.readiness + (question.kind === 'deep' ? 9 : 5)),
        xp: (current.xp ?? 0) + question.xp,
        energy: Math.min(5, (current.energy ?? 5) + 1),
        solved: firstSolve ? [...current.solved, question.id] : current.solved,
        completedToday:
          mode === 'daily' &&
          dailyQuestions.every((daily) => daily.id === question.id || current.solved.includes(daily.id)),
        lastVisit: todayKey,
      }))
      confetti({ particleCount: question.kind === 'deep' ? 80 : 40, spread: 64, origin: { y: 0.7 } })
    } else {
      playWrongSound()
      setProgress((current) => ({
        ...current,
        energy: Math.max(0, (current.energy ?? 5) - 1),
      }))
    }
  }

  function nextQuestion() {
    if (isCorrect) {
      if (mode === 'daily' && index >= activeSet.length - 1) {
        setScreen('map')
      } else {
        setIndex((current) => (current + 1) % activeSet.length)
        setScreen('lesson')
      }
      setAnswerShuffleSeed((current) => current + 1)
      setSelected(null)
      setShowHint(false)
      return
    }

    if (mode === 'practice' || mode === 'doom' || mode === 'podcast') {
      setIndex((current) => (current + 1) % activeSet.length)
    }
    setScreen('map')
    setSelected(null)
    setShowHint(false)
  }

  function resetQuestion() {
    setRemixSeeds((current) => ({
      ...current,
      [baseQuestion.id]: (current[baseQuestion.id] ?? 0) + 1,
    }))
    setAnswerShuffleSeed((current) => current + 1)
    setSelected(null)
    setShowHint(false)
  }

  function askDifferently() {
    setWordingModes((current) => ({
      ...current,
      [baseQuestion.id]: ((current[baseQuestion.id] ?? 0) + 1) % 3,
    }))
    setAnswerShuffleSeed((current) => current + 1)
    setSelected(null)
    setShowHint(false)
  }

  function startLesson() {
    setSelected(null)
    setShowHint(false)
    setAnswerShuffleSeed((current) => current + 1)
    setScreen('lesson')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function goHome() {
    setShowWelcome(true)
    setSelectedTrack(null)
    setScreen('map')
    setSelected(null)
    setShowHint(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const mood = selected ? (isCorrect ? 'win' : 'oops') : showHint ? 'thinking' : 'neutral'
  const dailyQuote = dailyQuotes[0]

  if (showWelcome) {
    return (
      <main className="welcome-shell">
        <section className="welcome-page" aria-label="Welcome to Floe Cuttlefish">
          <div className="welcome-actions">
            <button className="page-home" onClick={goHome} type="button">
              <House size={16} />
              Home
            </button>
          </div>
          <div className="welcome-copy">
            <h1>Learn the thing with Floe</h1>
          </div>
          <div className="welcome-art-wrap">
            <img className="welcome-art" src={welcomeCharacter} alt="Floe Cuttlefish character" />
          </div>
          <p className="welcome-line">{welcomeLine}</p>
          <div className="age-select" aria-label="Choose learning stage">
            {ageOptions.map((option) => (
              <button
                key={option.id}
                className={`${selectedAge === option.id ? 'active' : ''} ${option.id === 'career' ? 'career-hopper' : ''}`.trim()}
                onClick={() => {
                  setSelectedAge(option.id)
                  setSelectedStageDetail(defaultStageDetail(option.id))
                  setSelectedDiscipline('All')
                }}
                type="button"
              >
                {option.label}
              </button>
            ))}
          </div>
          {selectedAge !== 'career' ? (
            <div className="age-detail-select" aria-label="Choose school year">
              {ageDetailOptions[selectedAge].map((option) => (
                <button
                  key={option.id}
                  className={selectedStageDetail === option.id ? 'active' : ''}
                  onClick={() => setSelectedStageDetail(option.id)}
                  type="button"
                >
                  {option.label}
                </button>
              ))}
            </div>
          ) : null}
          <div className="welcome-progress-signup" aria-label="Track your progress">
            <p className="welcome-progress-title">Track your progress</p>
            <div className="welcome-progress-grid">
              <label className="welcome-progress-field">
                <span>Email (optional)</span>
                <input type="email" placeholder="name@example.com" />
              </label>
              <div className="welcome-progress-or">or</div>
              <label className="welcome-progress-field">
                <span>Username</span>
                <input type="text" placeholder="Anonymous username" />
              </label>
            </div>
          </div>
          <button className="welcome-cta" onClick={() => setShowWelcome(false)}>
            <Sparkles size={19} />
            Lets go
          </button>
        </section>
      </main>
    )
  }

  if (!selectedTrack) {
    return (
      <main className="menu-shell">
        <section className="landing-hero">
          <div className="landing-actions">
            <button className="page-home" onClick={goHome} type="button">
              <House size={16} />
              Home
            </button>
          </div>
          <div className="landing-copy">
            <div className="brand landing-brand">
              <Cuttlefish mood="neutral" />
              <div>
                <p className="eyebrow">Floe</p>
                <h1>Grow with Floe</h1>
                <p className="landing-subtitle">Learn the thing with Floe Cuttlefish.</p>
              </div>
            </div>
            <figure className="daily-quote">
              <blockquote>&ldquo;{dailyQuote.quote}&rdquo;</blockquote>
              <figcaption>
                {dailyQuote.author} {dailyQuote.year}
              </figcaption>
            </figure>
            <div className="landing-stats">
              <span><Flame size={16} /> daily streaks</span>
              <span><Star size={16} /> XP paths</span>
              <span><ShieldQuestion size={16} /> wrong-answer debriefs</span>
            </div>
          </div>
        </section>

        <section className="track-select" aria-label="Select a quiz track">
          <div className="section-heading">
            <p className="eyebrow">Choose your track</p>
            <h2>What are we training for?</h2>
          </div>
          <div className="course-browser" aria-label="Browse all quizzes by discipline">
            <div className="course-browser-heading">
              <div>
                <p className="eyebrow">By discipline</p>
                <h3>All available quizzes</h3>
              </div>
              <span>{visibleTracks.length} available</span>
            </div>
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
                      setSelected(null)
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
              <p className="no-course">No matching quiz track in this age stage yet. Try another discipline.</p>
            )}
          </div>
          <div className="track-suggestion">
            <p className="eyebrow">Missing something?</p>
            <p>Don&apos;t see the quiz track you want? Make a suggestion and we&apos;ll see if we can add it.</p>
            <textarea
              className="track-suggestion-box"
              placeholder="Suggest a quiz track, topic, or strange new obsession..."
              aria-label="Suggest a new quiz track"
              rows={4}
            />
          </div>
        </section>
      </main>
    )
  }

  if (!isSelectedCatalogReady) {
    return (
      <main className="app-shell">
        <section className="topbar">
          <div className="brand">
            <Cuttlefish mood="neutral" />
            <div>
              <p className="eyebrow">{selectedTrackInfo.title}</p>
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
          </div>
        </section>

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
      <section className="topbar">
        <div className="brand">
          {screen === 'lesson' ? (
            <StaticMascot src="/assets/cuttlefish/all-variants-normalized/05.png" />
          ) : (
            <Cuttlefish mood={mood} />
          )}
          <div>
            <p className="eyebrow">{selectedTrackInfo.title}</p>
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
          {selectedTrack === 'quant' && showLocalReferenceGuide && (
            <a className="track-back" href={quantReferenceGuide} target="_blank" rel="noreferrer">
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
            <span>{currentEnergy}/5 focus</span>
          </div>
          <div>
            <Star size={17} />
            <span>{currentXp} XP</span>
          </div>
          <div>
            <Target size={17} />
            <span>{progress.readiness}% ready</span>
          </div>
        </div>
      </section>

      {screen === 'map' && (
      <>
      <section className="dashboard">
        <article className="mission">
          <div className="mission-copy">
            <p className="eyebrow">Season 1: {selectedTrackInfo.title}</p>
            <h2>{selectedTrack === 'quant' ? 'Survive the interview reef' : 'Test the first four stops'}</h2>
            <p>
              You are underwater in the problem space. Each solved stop builds a route through the
              reef, from first foothold to moonshot.
            </p>
          </div>
          <div className="mode-switch" aria-label="Practice mode">
            <button className={mode === 'daily' ? 'active' : ''} onClick={() => { setMode('daily'); setIndex(0); setSelected(null); setScreen('map') }}>
              <Flame size={16} /> Daily
            </button>
            <button className={mode === 'practice' ? 'active' : ''} onClick={() => { setMode('practice'); setIndex(0); setSelected(null); setScreen('map') }}>
              <Repeat2 size={16} /> Endless
            </button>
            <button className={mode === 'doom' ? 'active' : ''} onClick={() => { setMode('doom'); setIndex(0); setSelected(null); setScreen('map') }}>
              <Sparkles size={16} /> Doom Scroll
            </button>
            <button className={mode === 'podcast' ? 'active' : ''} onClick={() => { setMode('podcast'); setIndex(0); setSelected(null); setScreen('map') }}>
              <Headphones size={16} /> Robo Podcast
            </button>
          </div>
        </article>

        <article className="readiness">
          <div className="ring" style={{ '--score': `${progress.readiness}%` } as React.CSSProperties}>
            <span>{progress.readiness}</span>
          </div>
          <div>
            <h3>{selectedTrack === 'quant' ? 'Interview readiness' : 'Quiz readiness'}</h3>
            <p>{completedCount}/4 daily reps solved. The cuttlefish is changing color, emotionally and legally.</p>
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
        <div className="path-track">
          <svg className="map-route" viewBox="0 0 1000 250" preserveAspectRatio="none" aria-hidden="true">
            <path
              d="M 78 178 C 190 40, 285 44, 380 134 S 560 246, 650 114 S 815 18, 930 92"
              pathLength="100"
            />
          </svg>
          {dailyQuestions.map((node, nodeIndex) => {
            const solved = progress.solved.includes(node.id)
            const current = mode === 'daily' && node.id === question.id
            return (
              <button
                key={node.id}
                className={`path-node node-${nodeIndex + 1} ${solved ? 'solved' : ''} ${current ? 'current' : ''}`}
                onClick={() => {
                  setMode('daily')
                  setIndex(nodeIndex)
                  setSelected(null)
                  setShowHint(false)
                  setScreen('map')
                }}
              >
                <span className="map-place">{mapScenery[nodeIndex]}</span>
                <img
                  className="map-location-art"
                  src={todayMapLocations[nodeIndex]}
                  alt={`${mapScenery[nodeIndex]} location`}
                  loading="lazy"
                />
                <span className="node-badge">{solved ? <CheckCircle2 size={18} /> : nodeIndex + 1}</span>
                <span>{node.chapter}</span>
                <small>{node.kind === 'deep' ? 'boss puzzle' : `${node.xp} XP`}</small>
              </button>
            )
          })}
        </div>

        <div className="map-brief">
          <div>
            <p className="eyebrow">Selected stop</p>
            <h3>{question.chapter}</h3>
            <p>{question.briefing}</p>
          </div>
          <button className="lets-go" onClick={startLesson}>
            <Sparkles size={18} />
            Let&apos;s go!
          </button>
        </div>
      </section>
      </>
      )}

      {screen === 'lesson' && (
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
                  <strong>{question.kind === 'deep' ? roles.explorer.name : roles.drill.name}</strong>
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
                  onChange={(event) =>
                    setThoughts((current) => ({
                      ...current,
                      [thoughtKey]: event.target.value,
                    }))
                  }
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
                    selected === answer.id ? 'selected' : '',
                    selected && answer.correct ? 'correct' : '',
                    selected === answer.id && !answer.correct ? 'wrong' : '',
                  ].join(' ')}
                  onClick={() => choose(answer)}
                >
                  <span className="answer-label" title={answer.label}>{answer.label}</span>
                  {selected && answer.correct && <CheckCircle2 size={18} />}
                  {selected === answer.id && !answer.correct && <XCircle size={18} />}
                </button>
              ))}
            </div>

            <div className="actions">
              <button className="secondary" onClick={() => setShowHint((value) => !value)}>
                <Sparkles size={16} /> Hint
              </button>
              <button className="secondary" onClick={askDifferently}>
                <ShieldQuestion size={16} /> Ask differently
              </button>
              <button className="secondary" onClick={resetQuestion}>
                <Repeat2 size={16} /> Reset
              </button>
              <button className="primary" disabled={!selected} onClick={nextQuestion}>
                {isCorrect ? 'Next question' : 'Back to map'}
              </button>
            </div>

            <AnimatePresence>
              {showHint && (
                <motion.div className="hint" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <div className="hint-speaker">
                    <SpeakerPortrait role="mentor" />
                    <div>
                      <strong>{roles.mentor.name} says:</strong>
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
                    {isCorrect ? <Trophy size={19} /> : <ShieldQuestion size={19} />}
                    <h3>{isCorrect ? 'Correct. Tiny arm-flap salute.' : 'Interesting, but the logic leaks ink.'}</h3>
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
                      <label htmlFor="wrong-answer-feedback">
                        Penny for your thoughts
                      </label>
                      <p>Tell us what you&apos;re thinking and we&apos;ll make improvements.</p>
                      <textarea
                        id="wrong-answer-feedback"
                        value={wrongAnswerFeedback[thoughtKey] ?? ''}
                        onChange={(event) =>
                          setWrongAnswerFeedback((current) => ({
                            ...current,
                            [thoughtKey]: event.target.value,
                          }))
                        }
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
      )}
    </main>
  )
}

export default App
