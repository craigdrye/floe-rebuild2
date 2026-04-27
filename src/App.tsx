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
import { quantEndlessQuestions } from './data/quantEndlessQuestions'

type Role = 'mentor' | 'skeptic' | 'drill' | 'explorer'
type Topic =
  | 'Game theory'
  | 'Probability'
  | 'Expected value'
  | 'Statistics'
  | 'ML'
  | 'Software'
  | 'Research'
  | 'Medical'
  | 'Series 86'
  | 'Regulatory'
  | 'Clinical Research'
  | 'Supply Chain'
  | 'Technical Sales'
  | 'UX Research'
  | 'AP'
  | 'A-level'
  | 'Primary'
type QuestionKind = 'quick' | 'deep'
type AgeGroup = 'primary' | 'high' | 'university' | 'career'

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

type Misconception = {
  tempting: string
  flaw: string
  reframe: string
}

type Answer = {
  id: string
  label: string
  correct: boolean
  misconceptions?: Misconception[]
}

type Question = {
  id: number
  kind: QuestionKind
  topic: Topic
  title: string
  chapter: string
  briefing: string
  setup?: string[]
  prompt: string
  fieldNote: string
  mentorHint: string
  answers: Answer[]
  solution: string
  xp: number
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

const questions: Question[] = [...starterQuestions, ...quantEndlessQuestions]

function makeSimpleQuestion(
  id: number,
  topic: Topic,
  chapter: string,
  title: string,
  prompt: string,
  correct: string,
  wrong: [string, string, string][],
): Question {
  return {
    id,
    kind: 'quick',
    topic,
    chapter,
    title,
    briefing: 'This is a first-pass test question for the course. Read the setup, make the best choice, then use the debrief to tighten the concept.',
    setup: ['Focus on the decision being tested.', 'Choose the answer that best matches the core principle, not just the answer that sounds familiar.'],
    prompt,
    fieldNote: 'For prototype courses, these questions test the shape of the learning loop before we deepen the curriculum.',
    mentorHint: 'Name the key concept first, then eliminate answers that confuse nearby ideas.',
    answers: answerSet(correct, wrong),
    solution: correct,
    xp: 10,
  }
}

const courseTestQuestions: Record<string, Question[]> = {
  primary: [
    makeSimpleQuestion(12001, 'Primary', 'Number Reef', 'Friendly fractions',
      'Which fraction is the largest?',
      '3/4',
      [
        ['1/2', 'One half is smaller than three quarters.', 'Think of a pizza: 3/4 means more slices than 1/2.'],
        ['2/5', 'Two fifths is less than one half.', 'Use a common denominator or decimal to compare quickly.'],
        ['1/3', 'One third is smaller than one half and much smaller than three quarters.', 'Bigger denominator means smaller pieces when the numerator is the same.'],
      ]),
    makeSimpleQuestion(12002, 'Primary', 'Logic Lagoon', 'Pattern step',
      'What comes next: 2, 4, 8, 16, ?',
      '32',
      [
        ['20', 'This adds 4, but the sequence is doubling each time.', 'Check whether each step uses the same rule.'],
        ['24', 'This mixes different rules and breaks the doubling pattern.', 'Multiply by 2 from one term to the next.'],
        ['30', '30 is close to 32 but does not match the rule.', 'Use exact operations, not rough estimates.'],
      ]),
    makeSimpleQuestion(12003, 'Primary', 'Word Dock', 'Reading detail',
      'A story says: "Mia packed a coat because the sky was dark and windy." Why did Mia pack a coat?',
      'She expected cold or bad weather',
      [
        ['She wanted to swim', 'Dark, windy weather does not suggest swimming.', 'Use clues from the sentence.'],
        ['She forgot her shoes', 'The sentence only explains coat choice.', 'Answer the exact question asked.'],
        ['She bought a new coat yesterday', 'That detail is not in the sentence.', 'Do not invent details that are not provided.'],
      ]),
    makeSimpleQuestion(12004, 'Primary', 'Curiosity Cove', 'Simple science',
      'Which is an example of evaporation?',
      'A puddle slowly disappearing on a sunny day',
      [
        ['Ice turning into water', 'That is melting, not evaporation.', 'Evaporation is liquid to gas.'],
        ['Water freezing into ice', 'That is freezing, not evaporation.', 'Look for water turning into vapor.'],
        ['Rain falling from clouds', 'That is precipitation.', 'Evaporation happens before clouds form.'],
      ]),
  ],
  apCalculus: [
    makeSimpleQuestion(13001, 'AP', 'AP Calculus Pier', 'Derivative intuition',
      'If f(x) = x^2, what is f\'(3)?',
      '6',
      [
        ['3', 'That is x, not 2x evaluated at x = 3.', 'Derivative of x^2 is 2x, then substitute x = 3.'],
        ['9', '9 is f(3), not f\'(3).', 'Distinguish function value from slope.'],
        ['12', 'That doubles twice.', 'Use 2x once for the derivative.'],
      ]),
    makeSimpleQuestion(13002, 'AP', 'AP Calculus Reef', 'Integral meaning',
      'What does a definite integral most directly represent in a basic AP Calculus setting?',
      'Accumulated change or signed area under a curve',
      [
        ['Only the slope at one point', 'Slope at one point is derivative language, not integral language.', 'Think accumulation rather than instantaneous rate.'],
        ['The highest point on the graph', 'An integral does not directly ask for a maximum.', 'Match the operation to its geometric meaning.'],
        ['A random average of y-values', 'Averages can involve integrals, but that is not the core idea.', 'Start with area/accumulation as the main interpretation.'],
      ]),
    makeSimpleQuestion(13003, 'AP', 'AP Calculus Dock', 'Chain rule',
      'If y = (3x + 1)^4, what derivative rule is most important?',
      'The chain rule',
      [
        ['The quotient rule', 'There is no quotient here.', 'Look for a function inside another function.'],
        ['The product rule', 'This is a composition, not a product of separate factors.', 'Outer power plus inner linear term means chain rule.'],
        ['No rule is needed', 'A nontrivial composition still needs a derivative rule.', 'Name the governing rule first, then compute.'],
      ]),
    makeSimpleQuestion(13004, 'AP', 'AP Calculus Lagoon', 'Concavity clue',
      'If f\'\'(x) > 0 on an interval, the graph of f is:',
      'Concave up',
      [
        ['Concave down', 'The sign is reversed.', 'Positive second derivative means the slope is increasing.'],
        ['Always decreasing', 'Concavity and increasing/decreasing are different ideas.', 'Separate first-derivative behavior from second-derivative behavior.'],
        ['Guaranteed to cross the x-axis', 'Second derivative sign says nothing direct about x-intercepts.', 'Use the derivative test that matches the question.'],
      ]),
  ],
  apBiology: [
    makeSimpleQuestion(13101, 'AP', 'AP Biology Reef', 'Cell transport',
      'What best describes osmosis?',
      'Movement of water across a selectively permeable membrane',
      [
        ['Movement of glucose using ATP pumps', 'That describes active transport of solutes, not osmosis.', 'Osmosis focuses on water movement.'],
        ['Random movement of all molecules equally', 'That is diffusion in general, not the specific membrane-water concept.', 'Osmosis is water plus membrane context.'],
        ['Cell division into two daughter cells', 'That is mitosis.', 'Separate transport processes from cell-cycle processes.'],
      ]),
    makeSimpleQuestion(13102, 'AP', 'AP Biology Dock', 'ATP source',
      'Which organelle is most associated with making ATP in eukaryotic cells?',
      'Mitochondria',
      [
        ['Ribosomes', 'Ribosomes build proteins, not most ATP.', 'Match organelle to its main job.'],
        ['Golgi apparatus', 'Golgi modifies and packages materials.', 'Energy production is the mitochondrion’s role.'],
        ['Nucleus', 'The nucleus stores DNA and regulates cell activity.', 'Do not confuse control centers with energy centers.'],
      ]),
    makeSimpleQuestion(13103, 'AP', 'AP Biology Cove', 'Natural selection',
      'For natural selection to occur, which condition matters most?',
      'Heritable variation that affects survival or reproduction',
      [
        ['All individuals being identical', 'No variation means nothing to select between.', 'Selection needs differences tied to fitness.'],
        ['Traits changing because organisms try harder', 'That is not Darwinian selection.', 'Focus on inherited variation, not effort.'],
        ['Every trait being beneficial', 'Selection acts among mixed outcomes, not universal benefits.', 'Variation plus differential success is the key.'],
      ]),
    makeSimpleQuestion(13104, 'AP', 'AP Biology Lagoon', 'DNA role',
      'What is the primary role of DNA?',
      'To store genetic information',
      [
        ['To directly produce ATP', 'ATP production is not DNA’s main role.', 'DNA stores instructions, it is not the cell’s fuel.'],
        ['To dissolve cell membranes', 'That is not a biological function of DNA.', 'Stay with information storage and inheritance.'],
        ['To act as the main structural protein', 'DNA is a nucleic acid, not the main structural protein.', 'Separate nucleic acids from proteins.'],
      ]),
  ],
  apChemistry: [
    makeSimpleQuestion(13201, 'AP', 'AP Chemistry Dock', 'Mole concept',
      'One mole of a substance equals:',
      '6.022 x 10^23 particles',
      [
        ['One gram of every substance', 'Moles are a counting unit, not always one gram.', 'Mass per mole depends on molar mass.'],
        ['The number of atoms in one molecule', 'That depends on the chemical formula.', 'A mole counts whole entities.'],
        ['Exactly one liter of gas', 'Gas volume depends on conditions.', 'Use particle count as the definition.'],
      ]),
    makeSimpleQuestion(13202, 'AP', 'AP Chemistry Reef', 'pH direction',
      'If a solution becomes more acidic, what usually happens to its pH?',
      'It decreases',
      [
        ['It increases', 'More acidic means lower pH, not higher.', 'Remember the pH scale runs opposite to acidity strength.'],
        ['It stays exactly the same', 'A change in acidity changes pH.', 'Use the scale relationship directly.'],
        ['It becomes zero every time', 'Zero is extreme, not universal.', 'The question asks about direction, not a fixed final value.'],
      ]),
    makeSimpleQuestion(13203, 'AP', 'AP Chemistry Cove', 'Reaction signs',
      'What best shows a chemical reaction has happened?',
      'A new substance is formed',
      [
        ['The beaker changed rooms', 'Location change is not chemistry.', 'Look for substance change, not container movement.'],
        ['Only the sample became smaller', 'Mass or volume change alone can be misleading.', 'The key is new composition.'],
        ['The liquid was stirred', 'Stirring is a physical action, not proof of reaction.', 'A reaction changes what the substance is.'],
      ]),
    makeSimpleQuestion(13204, 'AP', 'AP Chemistry Lagoon', 'Periodic trend',
      'Elements in the same column of the periodic table usually share:',
      'Similar valence electron patterns and chemical behavior',
      [
        ['The same mass number', 'Mass numbers vary.', 'Columns group similar outer-electron structures.'],
        ['Exactly the same number of neutrons', 'Neutron count is not what groups columns.', 'Chemical behavior tracks electron configuration.'],
        ['The same state of matter always', 'Elements in one group can differ in state.', 'The strongest shared pattern is valence behavior.'],
      ]),
  ],
  apPhysics: [
    makeSimpleQuestion(13301, 'AP', 'AP Physics Dock', 'Kinematics basics',
      'An object starts from rest and accelerates at 2 m/s^2 for 4 seconds. Final velocity?',
      '8 m/s',
      [
        ['2 m/s', 'That is the acceleration value, not the final velocity.', 'Use v = u + at.'],
        ['4 m/s', 'That uses time only and ignores acceleration magnitude.', 'Multiply acceleration by time from rest.'],
        ['16 m/s', 'That applies the factor twice.', 'Single-step substitution gives 0 + 2*4.'],
      ]),
    makeSimpleQuestion(13302, 'AP', 'AP Physics Reef', 'Newton second law',
      'Newton’s second law is usually written as:',
      'F = ma',
      [
        ['E = mc^2', 'That is mass-energy equivalence, not Newton’s second law.', 'Match the formula to the topic.'],
        ['v = d/t', 'That is average speed.', 'Force relates mass and acceleration.'],
        ['pH = -log[H+]', 'That is chemistry, not mechanics.', 'Keep formulas in their domain.'],
      ]),
    makeSimpleQuestion(13303, 'AP', 'AP Physics Cove', 'Energy conservation',
      'If friction is negligible, what often stays constant in a closed mechanical system?',
      'Total mechanical energy',
      [
        ['Only velocity', 'Velocity can change while total energy stays the same.', 'Separate state variables from conserved totals.'],
        ['Only acceleration', 'Acceleration can vary with position or force.', 'Look for the conserved quantity.'],
        ['Only height', 'Height often changes as energy swaps forms.', 'Potential and kinetic trade off.'],
      ]),
    makeSimpleQuestion(13304, 'AP', 'AP Physics Lagoon', 'Momentum intuition',
      'Momentum is mass multiplied by:',
      'Velocity',
      [
        ['Acceleration', 'That belongs in force relationships.', 'Momentum uses motion amount, not rate of change of velocity.'],
        ['Distance', 'Distance is not part of momentum definition.', 'Use p = mv.'],
        ['Time', 'Time alone is not in the formula.', 'Stay with mass times velocity.'],
      ]),
  ],
  apEnglish: [
    makeSimpleQuestion(13401, 'AP', 'AP English Lit Dock', 'Theme reading',
      'In literary analysis, a theme is best described as:',
      'A central idea or insight developed through the work',
      [
        ['The name of the main character', 'That is a character detail, not a theme.', 'Theme is about meaning, not labeling.'],
        ['Every event in chronological order', 'That is plot summary.', 'Analysis asks what the work is saying.'],
        ['The font used in the book', 'That is formatting, not interpretation.', 'Keep literary meaning separate from presentation.'],
      ]),
    makeSimpleQuestion(13402, 'AP', 'AP English Lit Reef', 'Evidence use',
      'What strengthens a literary analysis paragraph most?',
      'Specific textual evidence plus explanation of how it supports the claim',
      [
        ['A long summary with no quotes', 'Summary alone rarely proves interpretation.', 'Use evidence and analysis together.'],
        ['A quote with no explanation', 'Evidence without reasoning is incomplete.', 'Explain why the quoted detail matters.'],
        ['An unrelated personal opinion', 'Personal reaction is not enough for textual argument.', 'Stay anchored in the text.'],
      ]),
    makeSimpleQuestion(13403, 'AP', 'AP English Lit Cove', 'Tone clue',
      'Tone refers to the author’s or speaker’s:',
      'Attitude toward the subject or audience',
      [
        ['Sentence length only', 'Sentence length can contribute, but tone is broader.', 'Think attitude conveyed through language.'],
        ['Plot twist at the end', 'Plot and tone are different elements.', 'Tone is about feeling and stance.'],
        ['The page count of the work', 'Page count does not define tone.', 'Focus on language and attitude.'],
      ]),
    makeSimpleQuestion(13404, 'AP', 'AP English Lit Lagoon', 'Figurative language',
      'A metaphor does what?',
      'Compares unlike things without using “like” or “as”',
      [
        ['States only literal facts', 'Metaphor is figurative, not purely literal.', 'Look for implied comparison.'],
        ['Uses “like” or “as” directly', 'That is a simile.', 'Metaphor compares more directly.'],
        ['Ends every paragraph with rhyme', 'That is not metaphor.', 'Separate sound devices from comparison devices.'],
      ]),
  ],
  apHistory: [
    makeSimpleQuestion(13501, 'AP', 'AP U.S. History Dock', 'DBQ structure',
      'In a DBQ-style essay, what should come immediately after your thesis?',
      'Evidence and analysis that directly supports the thesis',
      [
        ['A full biography of every historical figure', 'Background can help but does not replace argument support.', 'Prioritize claim-evidence-reasoning.'],
        ['A completely new unrelated claim', 'That breaks argument coherence.', 'Keep paragraphs tied to the thesis.'],
        ['Only quotes with no explanation', 'Quotes alone are not analysis.', 'Explain how evidence proves your point.'],
      ]),
    makeSimpleQuestion(13502, 'AP', 'AP U.S. History Reef', 'Causation',
      'A strong historical causation answer usually does what?',
      'Explains how and why one development led to another',
      [
        ['Lists dates with no connection', 'Dates alone do not explain causation.', 'Show the relationship between events.'],
        ['Avoids evidence to stay brief', 'Causation claims need support.', 'Use evidence to trace the mechanism.'],
        ['Treats every event as equally important', 'Strong analysis weighs relative importance.', 'Not all causes matter equally.'],
      ]),
    makeSimpleQuestion(13503, 'AP', 'AP U.S. History Cove', 'Primary source use',
      'What makes a source “primary”?',
      'It was created during the period or by someone directly involved',
      [
        ['It appears first in a textbook chapter', 'Textbook order does not define source type.', 'Primary means direct from the time or participant.'],
        ['It is always more truthful than later sources', 'Primary sources can also be biased or limited.', 'Source type is not the same as reliability.'],
        ['It is shorter than a secondary source', 'Length is irrelevant.', 'Focus on origin and proximity.'],
      ]),
    makeSimpleQuestion(13504, 'AP', 'AP U.S. History Lagoon', 'Contextualization',
      'What is contextualization in AP history writing?',
      'Placing the argument within broader historical developments',
      [
        ['Repeating the thesis word for word', 'That restates, but does not contextualize.', 'Widen the frame around the argument.'],
        ['Adding random modern examples', 'Context should stay historically relevant.', 'Connect to the surrounding period and trends.'],
        ['Listing every fact you remember', 'Context is not a fact dump.', 'Select broader developments that illuminate the claim.'],
      ]),
  ],
  apEconomics: [
    makeSimpleQuestion(13601, 'AP', 'AP Economics Dock', 'Elasticity clue',
      'If demand changes a lot when price changes slightly, demand is:',
      'Elastic',
      [
        ['Inelastic', 'Inelastic demand changes less in response to price.', 'Large responsiveness means elasticity.'],
        ['Fixed by law', 'That is not an elasticity category.', 'Stay with the standard vocabulary.'],
        ['Always perfectly inelastic', 'The prompt says quantity reacts strongly.', 'Use the definition directly.'],
      ]),
    makeSimpleQuestion(13602, 'AP', 'AP Economics Reef', 'Opportunity cost',
      'Opportunity cost is best defined as:',
      'The value of the next best alternative you give up',
      [
        ['Only the money you pay', 'Costs can include more than cash.', 'Think in terms of forgone alternatives.'],
        ['Any benefit you gain', 'Benefit and cost are different.', 'Opportunity cost is what you sacrifice.'],
        ['A tax charged by the government', 'Taxes may be a cost, but not the general definition.', 'Use the broader economic idea.'],
      ]),
    makeSimpleQuestion(13603, 'AP', 'AP Economics Cove', 'Supply shift',
      'If production costs fall, what usually happens to supply?',
      'Supply increases',
      [
        ['Supply decreases', 'Lower production cost usually encourages more production.', 'Think about producer incentives.'],
        ['Demand increases automatically', 'The prompt is about supply, not demand.', 'Keep the side of the market straight.'],
        ['Price floors disappear', 'That is policy language, not the direct effect here.', 'Match the input to the market response.'],
      ]),
    makeSimpleQuestion(13604, 'AP', 'AP Economics Lagoon', 'Scarcity idea',
      'Scarcity in economics means:',
      'Resources are limited relative to wants',
      [
        ['Nobody can get anything', 'Scarcity does not mean zero availability.', 'It means tradeoffs exist because resources are limited.'],
        ['Only poor countries face limits', 'Scarcity is universal.', 'Every economy must choose among competing uses.'],
        ['Prices are always high', 'High prices can result, but that is not the definition.', 'Start with limited resources versus unlimited wants.'],
      ]),
  ],
  apComputerScience: [
    makeSimpleQuestion(13701, 'AP', 'AP CS Dock', 'Loop behavior',
      'What is a loop mainly used for in programming?',
      'To repeat a block of instructions',
      [
        ['To rename every variable', 'Renaming is not the main purpose of loops.', 'Loops repeat work.'],
        ['To guarantee no bugs', 'Structure helps, but loops do not guarantee correctness.', 'Focus on repetition and iteration.'],
        ['To turn code into a database', 'That is not what loops do.', 'Stay with control flow.'],
      ]),
    makeSimpleQuestion(13702, 'AP', 'AP CS Reef', 'Boolean logic',
      'A Boolean value can be:',
      'True or false',
      [
        ['Only whole numbers', 'Booleans are logical values, not just numbers.', 'Think yes/no states.'],
        ['Any decimal between 0 and 1', 'That is not the usual programming definition.', 'Boolean means two-valued logic.'],
        ['A list of strings', 'That is a collection, not a Boolean.', 'Use the data type that matches condition checks.'],
      ]),
    makeSimpleQuestion(13703, 'AP', 'AP CS Cove', 'Algorithm quality',
      'A good algorithm should be:',
      'Clear, correct, and efficient enough for the task',
      [
        ['As long as possible', 'Length alone does not improve quality.', 'Clarity and correctness matter more.'],
        ['Impossible to read', 'Unreadable code is not a virtue.', 'Good algorithms communicate logic well.'],
        ['Always recursive', 'Recursion is a tool, not a requirement.', 'Choose the right approach for the problem.'],
      ]),
    makeSimpleQuestion(13704, 'AP', 'AP CS Lagoon', 'Array idea',
      'An array is best described as:',
      'A collection of items stored in order',
      [
        ['A function that never returns', 'That is unrelated to arrays.', 'Arrays organize multiple values.'],
        ['A comment written by the programmer', 'Comments explain code; they are not data structures.', 'Use the data-structure definition.'],
        ['A network connection', 'That belongs to networking, not storage structure.', 'Think ordered collection.'],
      ]),
  ],
  alevelMaths: [
    makeSimpleQuestion(14001, 'A-level', 'A-level Maths Dock', 'Quadratic roots',
      'For x^2 - 5x + 6 = 0, what are the roots?',
      'x = 2 and x = 3',
      [
        ['x = -2 and x = -3', 'Signs are incorrect for this factorization.', 'Factor as (x - 2)(x - 3).'],
        ['x = 1 and x = 6', 'Those values multiply to 6 but do not sum to 5 in the right way for roots.', 'Check both product and middle term structure.'],
        ['x = 0 and x = 6', 'That does not satisfy the equation.', 'Substitute back to verify roots.'],
      ]),
    makeSimpleQuestion(14002, 'A-level', 'A-level Maths Reef', 'Function notation',
      'If f(x) = 2x + 5, what is f(4)?',
      '13',
      [
        ['8', 'That doubles x but ignores the +5.', 'Substitute fully, then simplify.'],
        ['9', 'That adds 5 incorrectly after substitution.', 'Compute 2*4 first, then add 5.'],
        ['20', 'That multiplies instead of evaluating the function correctly.', 'Follow the formula step by step.'],
      ]),
    makeSimpleQuestion(14003, 'A-level', 'A-level Maths Cove', 'Coordinate gradient',
      'What is the gradient between (1, 2) and (3, 6)?',
      '2',
      [
        ['4', 'That uses vertical change only.', 'Gradient is rise over run.'],
        ['1/2', 'That reverses the ratio.', 'Use change in y divided by change in x.'],
        ['8', 'That adds coordinates instead of comparing them.', 'Subtract corresponding coordinates first.'],
      ]),
    makeSimpleQuestion(14004, 'A-level', 'A-level Maths Lagoon', 'Indices rule',
      'What is x^3 x x^2?',
      'x^5',
      [
        ['x^6', 'That multiplies exponents instead of adding them.', 'Same base multiplied means add exponents.'],
        ['x^1', 'That cancels incorrectly.', 'There is no division here.'],
        ['2x^3', 'That treats powers like coefficients.', 'Keep coefficient and exponent rules separate.'],
      ]),
  ],
  alevelBiology: [
    makeSimpleQuestion(14101, 'A-level', 'A-level Biology Dock', 'Osmosis',
      'Osmosis is the movement of:',
      'Water through a partially permeable membrane',
      [
        ['Protein through a cell wall', 'Osmosis is about water, not protein transport.', 'Focus on water and membrane.'],
        ['Glucose by active transport only', 'That is a different transport mechanism.', 'Separate osmosis from active transport.'],
        ['DNA between cells', 'That is not osmosis.', 'Use the core water-membrane definition.'],
      ]),
    makeSimpleQuestion(14102, 'A-level', 'A-level Biology Reef', 'Enzyme effect',
      'What do enzymes do in cells?',
      'Speed up chemical reactions',
      [
        ['Store all genetic information', 'DNA stores genetic information, not enzymes.', 'Enzymes are biological catalysts.'],
        ['Destroy all substrates', 'They act on substrates, but the key role is catalysis.', 'Think reaction rate, not destruction.'],
        ['Make energy out of nothing', 'They help reactions but do not violate energy conservation.', 'Stay with catalyst function.'],
      ]),
    makeSimpleQuestion(14103, 'A-level', 'A-level Biology Cove', 'DNA location',
      'In eukaryotic cells, DNA is mainly found in the:',
      'Nucleus',
      [
        ['Cell membrane', 'The membrane encloses the cell but does not mainly store DNA.', 'Match structure to function.'],
        ['Ribosome', 'Ribosomes make proteins.', 'Do not mix protein synthesis with DNA storage.'],
        ['Vacuole', 'Vacuoles serve storage roles, not main DNA storage.', 'The nucleus is the primary location.'],
      ]),
    makeSimpleQuestion(14104, 'A-level', 'A-level Biology Lagoon', 'Gas exchange',
      'The main function of alveoli in the lungs is:',
      'Gas exchange',
      [
        ['Blood cell production', 'That happens in bone marrow, not alveoli.', 'Alveoli exchange oxygen and carbon dioxide.'],
        ['Digestion of food', 'That belongs to the digestive system.', 'Match organ structure to system function.'],
        ['Nerve transmission', 'That belongs to the nervous system.', 'Stay within respiration.'],
      ]),
  ],
  alevelChemistry: [
    makeSimpleQuestion(14201, 'A-level', 'A-level Chemistry Dock', 'Mole concept',
      'What is one mole?',
      '6.022 x 10^23 particles of a substance',
      [
        ['The mass of one gram exactly', 'One mole is a counting unit, not always one gram.', 'Molar mass links grams to moles by substance.'],
        ['The number of atoms in one molecule', 'Atoms per molecule depend on chemical formula.', 'A mole counts entities, whatever those entities are.'],
        ['A fixed volume of any gas at any condition', 'Gas volume depends on temperature and pressure.', 'Use particle count as the core definition.'],
      ]),
    makeSimpleQuestion(14202, 'A-level', 'A-level Chemistry Reef', 'Acid definition',
      'An acid is commonly described as a substance that:',
      'Releases H+ ions in solution',
      [
        ['Always contains oxygen', 'Many acids do not.', 'Use the ion-based definition.'],
        ['Only reacts with metals', 'Acids can do that, but that is not the core definition.', 'Define first, then infer behavior.'],
        ['Must be purple in color', 'Color is not part of the definition.', 'Ignore irrelevant sensory details.'],
      ]),
    makeSimpleQuestion(14203, 'A-level', 'A-level Chemistry Cove', 'Bond type',
      'Ionic bonding usually involves:',
      'Transfer of electrons',
      [
        ['Sharing electrons equally', 'That is covalent language.', 'Ionic bonding is transfer, not sharing.'],
        ['No electrons at all', 'Bonding depends on electron behavior.', 'Use the transfer model.'],
        ['Only neutrons moving between atoms', 'Neutrons are not transferred in bonding.', 'Keep subatomic roles straight.'],
      ]),
    makeSimpleQuestion(14204, 'A-level', 'A-level Chemistry Lagoon', 'Exothermic idea',
      'An exothermic reaction:',
      'Releases energy to the surroundings',
      [
        ['Always freezes the container', 'Temperature effects vary and that is not the definition.', 'Focus on energy flow direction.'],
        ['Absorbs energy from the surroundings', 'That is endothermic.', 'Exothermic means energy out.'],
        ['Creates matter from nothing', 'That is not chemistry.', 'Stay with energy transfer.'],
      ]),
  ],
  alevelPhysics: [
    makeSimpleQuestion(14301, 'A-level', 'A-level Physics Dock', 'Kinematics basics',
      'An object accelerates uniformly from rest at 2 m/s^2 for 4 seconds. Final velocity?',
      '8 m/s',
      [
        ['2 m/s', 'That is the acceleration value, not final velocity.', 'Use v = u + at.'],
        ['4 m/s', 'That uses time only and ignores acceleration magnitude.', 'Multiply acceleration by time from rest.'],
        ['16 m/s', 'That over-multiplies by applying the rule twice.', 'Single-step substitution gives v = 0 + 2*4.'],
      ]),
    makeSimpleQuestion(14302, 'A-level', 'A-level Physics Reef', 'Power equation',
      'Electrical power is commonly calculated as:',
      'P = IV',
      [
        ['F = ma', 'That is Newton’s second law.', 'Use the electricity formula.'],
        ['v = f lambda', 'That is a wave relation.', 'Match the equation to the topic.'],
        ['E = mc^2', 'That is relativity, not basic circuit power.', 'Stay inside the unit being tested.'],
      ]),
    makeSimpleQuestion(14303, 'A-level', 'A-level Physics Cove', 'Wave property',
      'Frequency is measured in:',
      'Hertz',
      [
        ['Newtons', 'Newtons measure force.', 'Hertz measures cycles per second.'],
        ['Joules', 'Joules measure energy.', 'Choose the unit tied to oscillation rate.'],
        ['Volts', 'Volts measure electric potential difference.', 'Do not mix units across topics.'],
      ]),
    makeSimpleQuestion(14304, 'A-level', 'A-level Physics Lagoon', 'Momentum equation',
      'Momentum is given by:',
      'p = mv',
      [
        ['p = ma', 'That mixes momentum with acceleration.', 'Momentum depends on mass and velocity.'],
        ['p = F/t', 'That is not the standard definition.', 'Start from mass times velocity.'],
        ['p = V/I', 'That belongs to resistance calculations.', 'Keep formulas domain-specific.'],
      ]),
  ],
  alevelEconomics: [
    makeSimpleQuestion(14401, 'A-level', 'A-level Economics Dock', 'Price elasticity',
      'If demand changes a lot when price changes slightly, demand is:',
      'Price elastic',
      [
        ['Price inelastic', 'Inelastic demand changes little with price changes.', 'Large responsiveness means elastic.'],
        ['Perfectly fixed', 'Perfectly fixed means no response.', 'The prompt says demand changes a lot.'],
        ['Unit free', 'This is not an elasticity category.', 'Use the standard elastic/inelastic classification.'],
      ]),
    makeSimpleQuestion(14402, 'A-level', 'A-level Economics Reef', 'Opportunity cost',
      'Opportunity cost is:',
      'The next best alternative forgone',
      [
        ['Only the cash price paid', 'Opportunity cost is broader than money.', 'Include what you give up by choosing one option.'],
        ['Any profit you make later', 'Profit is different from sacrificed alternative value.', 'Stay with forgone choice.'],
        ['A mandatory tax', 'Taxes are not the general definition.', 'Use the broader economic term.'],
      ]),
    makeSimpleQuestion(14403, 'A-level', 'A-level Economics Cove', 'Inflation idea',
      'Inflation means:',
      'A general rise in prices over time',
      [
        ['All wages doubling instantly', 'Wages may move differently.', 'Inflation is about the general price level.'],
        ['Every good becoming scarce', 'Scarcity and inflation are related but not identical.', 'Use the price-level definition.'],
        ['Interest rates always falling', 'Interest rates can move either way.', 'Do not confuse policy reaction with definition.'],
      ]),
    makeSimpleQuestion(14404, 'A-level', 'A-level Economics Lagoon', 'Market equilibrium',
      'Market equilibrium happens where:',
      'Quantity demanded equals quantity supplied',
      [
        ['Demand is zero', 'That is not equilibrium by itself.', 'Equilibrium balances both sides of the market.'],
        ['Prices never change again', 'Equilibrium can shift when conditions change.', 'It is a balancing point, not permanent stillness.'],
        ['Supply is always larger than demand', 'That would imply surplus, not equilibrium.', 'Use equality of quantity supplied and demanded.'],
      ]),
  ],
  alevelHistory: [
    makeSimpleQuestion(14501, 'A-level', 'A-level History Dock', 'Source evaluation',
      'When evaluating a historical source, what matters most first?',
      'Who created it, when, and for what purpose',
      [
        ['How long the source is', 'Length does not determine usefulness.', 'Origin and purpose come first.'],
        ['Whether the handwriting is neat', 'Presentation is secondary.', 'Start with provenance and motive.'],
        ['Whether it agrees with your first opinion', 'Agreement does not make a source stronger.', 'Evaluate source context before interpretation.'],
      ]),
    makeSimpleQuestion(14502, 'A-level', 'A-level History Reef', 'Argument structure',
      'A strong history essay paragraph usually begins with:',
      'A clear analytical point',
      [
        ['A random fact', 'Facts need to support an argument.', 'Lead with the point, then support it.'],
        ['A long quotation', 'Quotations work better after a point is established.', 'Argument first, evidence second.'],
        ['The final conclusion of the essay', 'That belongs at the end.', 'Build the case step by step.'],
      ]),
    makeSimpleQuestion(14503, 'A-level', 'A-level History Cove', 'Causation',
      'Good causation analysis in history should:',
      'Explain relative importance and how causes connect',
      [
        ['List causes without explanation', 'Listing is weaker than analysis.', 'Show how causes interact and which matter most.'],
        ['Treat all causes as equal automatically', 'Strong essays often rank or weigh causes.', 'Relative importance matters.'],
        ['Avoid evidence to save time', 'Analysis still needs support.', 'Use evidence to justify the causal claim.'],
      ]),
    makeSimpleQuestion(14504, 'A-level', 'A-level History Lagoon', 'Continuity and change',
      'A continuity-and-change question asks you to identify:',
      'What stayed the same and what changed over time',
      [
        ['Only dates in order', 'Chronology helps, but the question asks for pattern analysis.', 'Compare persistence with change.'],
        ['Only one dramatic event', 'The task is broader than a single event.', 'Track patterns across time.'],
        ['A fictional version of events', 'History analysis uses evidence, not invention.', 'Stay with real developments over time.'],
      ]),
  ],
  alevelEnglish: [
    makeSimpleQuestion(14601, 'A-level', 'A-level English Dock', 'Theme',
      'A theme in literature is:',
      'A central idea explored through the text',
      [
        ['The cover design', 'That is presentation, not literary meaning.', 'Themes are about ideas and insights.'],
        ['The order of page numbers', 'That is formatting, not interpretation.', 'Keep the focus on meaning.'],
        ['The author’s address', 'Biographical detail is not theme.', 'Theme comes from the text’s ideas.'],
      ]),
    makeSimpleQuestion(14602, 'A-level', 'A-level English Reef', 'Close reading',
      'Close reading means paying careful attention to:',
      'Language, structure, and detail in the text',
      [
        ['Only the title', 'The whole text matters.', 'Read specific wording and construction carefully.'],
        ['Only your first emotional reaction', 'Response matters, but analysis needs textual detail.', 'Ground interpretation in the words on the page.'],
        ['The movie version instead of the text', 'That swaps the source entirely.', 'Stay with the text itself.'],
      ]),
    makeSimpleQuestion(14603, 'A-level', 'A-level English Cove', 'Characterization',
      'Characterization is how a writer:',
      'Builds and reveals a character',
      [
        ['Prints the page', 'That is production, not writing craft.', 'Characterization shapes people in the story.'],
        ['Solves algebra equations', 'That belongs to maths, not literature.', 'Stay with literary technique.'],
        ['Names the chapters only', 'Chapter titles can help, but characterization is broader.', 'Think of actions, speech, and description.'],
      ]),
    makeSimpleQuestion(14604, 'A-level', 'A-level English Lagoon', 'Comparison skill',
      'In a comparison essay, the best structure usually:',
      'Links similarities and differences to a clear argument',
      [
        ['Summarizes one text fully, then stops', 'Comparison needs both texts engaged.', 'Keep the central argument active across both works.'],
        ['Ignores differences completely', 'Differences often matter as much as similarities.', 'Compare and contrast with purpose.'],
        ['Lists quotations without analysis', 'Quotation alone is not enough.', 'Use evidence to support comparison points.'],
      ]),
  ],
  alevelComputerScience: [
    makeSimpleQuestion(14701, 'A-level', 'A-level CS Dock', 'Algorithm idea',
      'An algorithm is best described as:',
      'A step-by-step method for solving a problem',
      [
        ['A single random guess', 'Algorithms follow defined steps.', 'Think procedure, not guesswork.'],
        ['A picture only', 'Diagrams can help, but the algorithm is the method itself.', 'Focus on process.'],
        ['The computer hardware case', 'Hardware and algorithms are different things.', 'Algorithm refers to logic, not equipment.'],
      ]),
    makeSimpleQuestion(14702, 'A-level', 'A-level CS Reef', 'Binary digits',
      'Binary is a number system based on:',
      '2',
      [
        ['10', 'That is decimal.', 'Binary uses only 0 and 1.'],
        ['16', 'That is hexadecimal.', 'Match the base to the system name.'],
        ['8', 'That is octal.', 'Binary is base 2.'],
      ]),
    makeSimpleQuestion(14703, 'A-level', 'A-level CS Cove', 'Variable role',
      'A variable in a program is used to:',
      'Store a value that can be referenced or changed',
      [
        ['Print the monitor', 'Variables do not control hardware printing.', 'Think storage in a program.'],
        ['Guarantee the program is bug-free', 'Variables are useful, but they do not guarantee correctness.', 'Separate language features from quality outcomes.'],
        ['Delete the operating system', 'That is unrelated and absurd.', 'Use the programming definition.'],
      ]),
    makeSimpleQuestion(14704, 'A-level', 'A-level CS Lagoon', 'Conditionals',
      'A conditional statement is mainly for:',
      'Making decisions based on whether a condition is true',
      [
        ['Drawing graphics automatically', 'Conditionals are about choice, not graphics specifically.', 'Think if/else logic.'],
        ['Repeating code forever', 'That is loop behavior, not conditionals.', 'Conditionals choose between paths.'],
        ['Turning text into sound', 'That is unrelated to control flow.', 'Use the decision-making definition.'],
      ]),
  ],
  ml: [
    makeSimpleQuestion(2001, 'ML', 'Metrics Reef', 'Precision vs recall',
      'A fraud model flags transactions for review. Missing fraud is costly, but reviewing extra legitimate transactions is acceptable. Which metric should you prioritize?',
      'Recall, because you want to catch as many true fraud cases as possible',
      [
        ['Precision, because every flagged transaction should be fraud', 'Precision reduces false alarms, but this setup says false alarms are acceptable.', 'When missing positives is costly, prioritize recall.'],
        ['Accuracy, because it measures total correctness', 'Fraud is usually rare, so accuracy can look high while missing fraud.', 'Use a metric aligned with the business cost.'],
        ['Mean squared error, because it penalizes large errors', 'MSE is a regression metric, not the main fit for binary fraud triage.', 'Match metric type to task type.'],
      ]),
    makeSimpleQuestion(2002, 'ML', 'Validation Cove', 'Train/test leakage',
      'You normalize a dataset using the mean and standard deviation of the full dataset before splitting into train and test. What is the issue?',
      'This leaks information from the test set into training preprocessing',
      [
        ['It makes the model too slow', 'The main problem is not speed; it is contaminated evaluation.', 'Fit preprocessing only on training data, then apply it to validation/test data.'],
        ['It guarantees overfitting', 'Leakage can inflate evaluation, but overfitting is a different mechanism.', 'Separate leakage from model capacity issues.'],
        ['It is always fine for normalization', 'Normalization can leak information when fitted on the full dataset.', 'Treat preprocessing parameters as learned from training data only.'],
      ]),
    makeSimpleQuestion(2003, 'ML', 'Experiment Pier', 'A/B testing basics',
      'An experiment shows a small lift, but the p-value is 0.38. What should you conclude?',
      'The observed lift is not statistically convincing under the test',
      [
        ['Ship it because lift is positive', 'A positive point estimate can be noise.', 'Check uncertainty before acting on small differences.'],
        ['The treatment definitely has no effect', 'A high p-value does not prove zero effect.', 'It means this experiment did not provide strong evidence.'],
        ['Increase alpha after seeing the result', 'Changing the threshold after results invalidates the test.', 'Set decision rules before looking.'],
      ]),
    makeSimpleQuestion(2004, 'ML', 'Model Cave', 'Overfitting signal',
      'A model has very low training error but much worse validation error. What is the most likely diagnosis?',
      'Overfitting: the model learned training-specific patterns that do not generalize',
      [
        ['Underfitting', 'Underfitting usually gives poor train and validation performance.', 'Compare both train and validation error.'],
        ['Perfect generalization', 'Validation error is the evidence against that.', 'Generalization is measured on held-out data.'],
        ['Data leakage', 'Leakage often makes validation look too good, not much worse.', 'Use the direction of the gap to diagnose.'],
      ]),
  ],
  software: [
    makeSimpleQuestion(3001, 'Software', 'Array Dock', 'Hash map lookup',
      'You need to check whether any two numbers in an array sum to a target. What is the usual efficient approach?',
      'Scan once while storing previously seen complements or values in a hash map/set',
      [
        ['Sort and try every pair', 'Sorting can help, but trying every pair is still quadratic.', 'Use a hash structure for constant-time lookup.'],
        ['Use recursion over all subsets', 'That solves a much larger problem than needed.', 'Keep the state minimal for two-sum.'],
        ['Always use dynamic programming', 'DP is unnecessary for this simple pair lookup.', 'Pick the simplest data structure that matches the query.'],
      ]),
    makeSimpleQuestion(3002, 'Software', 'Debug Swamp', 'Repro first',
      'A bug appears only sometimes in production. What is the best first engineering move?',
      'Create a reproducible case or collect enough logs to isolate conditions',
      [
        ['Rewrite the whole module', 'That is high-risk without knowing the cause.', 'First reduce uncertainty.'],
        ['Ignore it until it happens again', 'Intermittent bugs often get worse and need instrumentation.', 'Capture evidence while the system is live.'],
        ['Patch a guessed fix immediately', 'A guessed fix can mask or worsen the issue.', 'Reproduce, observe, then patch.'],
      ]),
    makeSimpleQuestion(3003, 'Software', 'System Design Reef', 'Cache tradeoff',
      'A cache improves latency but can serve stale data. What is the core design tradeoff?',
      'Freshness versus speed',
      [
        ['CPU versus syntax', 'Syntax is not a system design tradeoff.', 'Name the user-visible and operational tradeoff.'],
        ['Memory versus indentation', 'Indentation is irrelevant to cache behavior.', 'Cache design often trades memory and freshness for speed.'],
        ['Security versus comments', 'Comments are not the key cache concern.', 'Focus on data consistency and latency.'],
      ]),
    makeSimpleQuestion(3004, 'Software', 'Complexity Lagoon', 'Big O loop',
      'A loop over n items contains a nested loop over the same n items. What is the usual time complexity?',
      'O(n^2)',
      [
        ['O(n)', 'That would be one pass, not nested passes.', 'Multiply nested independent loops.'],
        ['O(log n)', 'Logarithmic behavior usually comes from halving/search trees.', 'Nested full scans are quadratic.'],
        ['O(1)', 'The work grows with n.', 'Constant time means no growth with input size.'],
      ]),
  ],
  research: [
    makeSimpleQuestion(4001, 'Research', 'Paper Reef', 'Abstract triage',
      'When reading a new paper quickly, what should you identify first?',
      'The question, method, main result, and limitation',
      [
        ['Every citation in order', 'Citation chasing can wait until you know why the paper matters.', 'First locate the paper’s contribution.'],
        ['Only the conclusion', 'The conclusion without method can be misleading.', 'Pair claims with evidence.'],
        ['The prettiest figure', 'Figures help, but they need context.', 'Start with the research question and result.'],
      ]),
    makeSimpleQuestion(4002, 'Research', 'Causal Cove', 'Confounding',
      'A study finds people who drink more coffee work longer hours. Why should you hesitate before saying coffee causes longer hours?',
      'A third factor, like job type or workload, may affect both coffee intake and hours worked',
      [
        ['Correlation always proves causation', 'Correlation alone does not rule out confounding.', 'Ask what else could explain both variables.'],
        ['The result must be random noise', 'It may be real association without being causal.', 'Separate association from causal interpretation.'],
        ['Sample size never matters', 'Sample size affects uncertainty.', 'Assess both design and statistical precision.'],
      ]),
    makeSimpleQuestion(4003, 'Research', 'Methods Dock', 'Control group',
      'Why include a control group in an experiment?',
      'To estimate what would have happened without the treatment',
      [
        ['To make the paper longer', 'Length is not the scientific reason.', 'Controls create a comparison baseline.'],
        ['To guarantee significance', 'Controls do not guarantee any result.', 'They improve interpretability of differences.'],
        ['To remove all bias automatically', 'Bad design can still be biased.', 'Controls help, but design quality still matters.'],
      ]),
    makeSimpleQuestion(4004, 'Research', 'Replication Lagoon', 'Replication',
      'Why does replication matter?',
      'It checks whether a finding survives new data, settings, or researchers',
      [
        ['It proves a theory forever', 'Replication increases confidence but does not create absolute proof.', 'Science updates confidence with evidence.'],
        ['It is only needed for failed papers', 'Important findings need replication too.', 'Replication tests robustness.'],
        ['It replaces theory', 'Replication and theory answer different needs.', 'Use replication to test reliability, not explain mechanisms alone.'],
      ]),
  ],
  medical: [
    makeSimpleQuestion(5001, 'Medical', 'Vitals Dock', 'Triage priority',
      'A patient has chest pain, shortness of breath, and low blood pressure. What is the safest first priority?',
      'Assess ABCs and escalate urgent evaluation',
      [
        ['Schedule routine follow-up', 'The symptoms suggest possible instability.', 'Triage unstable signs first.'],
        ['Focus only on diet history', 'History matters, but immediate danger comes first.', 'Stabilize and assess urgent risks.'],
        ['Wait for symptoms to resolve', 'Waiting can be unsafe with red flags.', 'Low blood pressure plus chest symptoms needs urgent attention.'],
      ]),
    makeSimpleQuestion(5002, 'Medical', 'Diagnosis Reef', 'Sensitivity use',
      'A screening test has very high sensitivity. What is it especially useful for?',
      'Ruling out disease when the test is negative',
      [
        ['Confirming disease when positive', 'That is more tied to specificity.', 'High sensitivity means few false negatives.'],
        ['Measuring treatment dose', 'Sensitivity is about test performance, not dosing.', 'Keep diagnostic metrics separate from treatment planning.'],
        ['Replacing clinical judgment', 'Tests support judgment; they do not replace context.', 'Use test results with pretest probability.'],
      ]),
    makeSimpleQuestion(5003, 'Medical', 'Evidence Cove', 'Relative risk',
      'A risk drops from 2% to 1%. Which description is most complete?',
      'A 50% relative reduction and a 1 percentage point absolute reduction',
      [
        ['Only a 50 percentage point reduction', 'That confuses relative percent with absolute percentage points.', 'Report both when possible.'],
        ['No meaningful change', 'A one-point absolute reduction can matter depending on context.', 'Interpret with baseline risk and stakes.'],
        ['A 1% relative reduction', 'Relative reduction is (2 - 1) / 2 = 50%.', 'Compute relative change against the starting risk.'],
      ]),
    makeSimpleQuestion(5004, 'Medical', 'Safety Lagoon', 'Contraindication',
      'What is a contraindication?',
      'A reason a treatment should not be used because it may cause harm',
      [
        ['A reason treatment is guaranteed to work', 'That is almost the opposite.', 'Contraindications flag risk.'],
        ['A billing code', 'Billing codes classify services; contraindications guide safety.', 'Keep administrative and clinical concepts separate.'],
        ['A minor side effect', 'Side effects can occur, but contraindications are reasons to avoid or reconsider treatment.', 'Think safety boundary.'],
      ]),
  ],
  series86: [
    makeSimpleQuestion(6001, 'Series 86', 'Equity Research Dock', 'EPS basics',
      'A company earns $100 million and has 50 million shares outstanding. What is EPS?',
      '$2.00',
      [
        ['$0.50', 'That divides shares by earnings instead of earnings by shares.', 'EPS = net income / shares.'],
        ['$50.00', 'That ignores the million-unit scale.', 'Keep units consistent.'],
        ['$100.00', 'That is total earnings, not earnings per share.', 'Per-share means divide by share count.'],
      ]),
    makeSimpleQuestion(6002, 'Series 86', 'Valuation Reef', 'P/E multiple',
      'A stock trades at $40 and expected EPS is $2. What is the forward P/E?',
      '20x',
      [
        ['0.05x', 'That is EPS divided by price.', 'P/E = price / earnings per share.'],
        ['2x', 'That misses a factor of ten.', 'Divide 40 by 2.'],
        ['$80', 'P/E is a multiple, not a dollar value.', 'Use x notation for valuation multiples.'],
      ]),
    makeSimpleQuestion(6003, 'Series 86', 'Research Swamp', 'Channel checks',
      'What is the main purpose of channel checks in equity research?',
      'To gather industry or supply-chain evidence that can inform company forecasts',
      [
        ['To guarantee inside information', 'Research must avoid material nonpublic information.', 'Use lawful, mosaic-style evidence.'],
        ['To replace financial statements', 'Channel checks supplement filings; they do not replace them.', 'Combine qualitative checks with financial analysis.'],
        ['To set accounting rules', 'Accounting standards are not set by analysts.', 'Analysts interpret information, they do not write GAAP.'],
      ]),
    makeSimpleQuestion(6004, 'Series 86', 'Forecast Lagoon', 'Revenue build',
      'Which is a basic bottom-up way to forecast revenue?',
      'Units sold multiplied by average selling price',
      [
        ['Net income divided by beta', 'Beta is a market risk measure, not a revenue driver.', 'Start from operating drivers.'],
        ['Debt minus cash', 'That relates to enterprise value, not revenue.', 'Use business volume and pricing.'],
        ['Share count times dividend yield', 'That relates to equity distributions, not revenue.', 'Revenue comes from sales activity.'],
      ]),
  ],
  regulatory: [
    makeSimpleQuestion(7001, 'Regulatory', 'Submission Dock', 'Regulatory strategy',
      'A startup wants to launch a new medical device in the US. The product is similar to an existing legally marketed device, but not identical. What is the best first regulatory question?',
      'Whether there is a suitable predicate device and what pathway the differences imply',
      [
        ['How quickly marketing can write claims', 'Claims matter, but pathway and predicate logic come first.', 'Start with intended use, technological differences, and pathway risk.'],
        ['Whether the device looks expensive enough for premium pricing', 'Pricing is commercial strategy, not regulatory classification.', 'Regulatory work starts with safety, effectiveness, and pathway.'],
        ['Whether competitors have attractive websites', 'Competitor materials may inform claims, but they do not establish clearance strategy.', 'Anchor the plan in FDA pathway requirements.'],
      ]),
    makeSimpleQuestion(7002, 'Regulatory', 'Claims Reef', 'Labeling boundaries',
      'A product team wants to add a stronger claim to the website because early users like the product. What should regulatory affairs do first?',
      'Check whether the claim is supported by evidence and consistent with the cleared or approved intended use',
      [
        ['Approve it because users said it worked', 'Anecdotes are not enough for regulated claims.', 'Claims need evidence and must stay inside the authorized use.'],
        ['Block every marketing claim automatically', 'Regulatory should guide compliant communication, not freeze the business by default.', 'The right question is what can be supported.'],
        ['Ask sales to decide because they know customers', 'Sales input is useful, but regulatory claims need evidence and compliance review.', 'Separate customer language from allowed promotional claims.'],
      ]),
    makeSimpleQuestion(7003, 'Regulatory', 'Change Control Cove', 'Design change',
      'After launch, engineering changes a material used in a device component. What is the safest regulatory instinct?',
      'Assess whether the change could affect safety, effectiveness, performance, or regulatory filings before release',
      [
        ['Ship it if the part still fits', 'Physical fit is not the only risk.', 'Evaluate impact on safety, performance, biocompatibility, and documentation.'],
        ['Assume every change needs a new approval', 'Some changes do not trigger a new submission, but they still need documented assessment.', 'Use a structured change-control decision.'],
        ['Only tell regulatory after launch', 'That creates avoidable compliance risk.', 'Regulatory review belongs before implementation.'],
      ]),
    makeSimpleQuestion(7004, 'Regulatory', 'Audit Lagoon', 'Inspection readiness',
      'An auditor asks why a requirement changed six months ago. What evidence should a well-run team be able to show?',
      'A traceable record explaining the change, review, approval, and impact assessment',
      [
        ['A verbal explanation from the engineer who remembers it', 'Memory is fragile and not inspection-ready.', 'Audits depend on documented traceability.'],
        ['Only the newest version of the document', 'The current state matters, but the history and rationale matter too.', 'Keep change history and approvals visible.'],
        ['A promise that the product still works', 'Assertions are weaker than records.', 'Show controlled evidence, not vibes in a lab coat.'],
      ]),
  ],
  clinicalResearch: [
    makeSimpleQuestion(8001, 'Clinical Research', 'Consent Dock', 'Informed consent',
      'A participant signs a consent form, then asks a basic question that shows they did not understand the study risks. What should a clinical research coordinator do?',
      'Pause and re-explain the study in understandable language before proceeding',
      [
        ['Continue because the form is signed', 'A signature alone does not prove informed consent.', 'Consent is a process, not a paper trophy.'],
        ['Tell them to ask the sponsor later', 'The site team must support understanding before participation.', 'Address comprehension before study procedures.'],
        ['Remove them from the study immediately', 'Confusion calls for clarification first unless they choose not to continue.', 'Protect autonomy by making the decision informed.'],
      ]),
    makeSimpleQuestion(8002, 'Clinical Research', 'Protocol Reef', 'Protocol deviation',
      'A required study visit happens outside the allowed visit window. What is the best response?',
      'Document the deviation, assess participant impact, and follow reporting requirements',
      [
        ['Hide it because the visit still happened', 'Hiding deviations creates serious quality and compliance risk.', 'Document and assess transparently.'],
        ['Withdraw the participant automatically', 'Not every deviation requires withdrawal.', 'Follow the protocol, PI judgment, and reporting rules.'],
        ['Change the source record to fit the window', 'Altering records is not acceptable.', 'Records should reflect what actually happened.'],
      ]),
    makeSimpleQuestion(8003, 'Clinical Research', 'Source Data Swamp', 'Source documentation',
      'Why does source documentation matter in a clinical trial?',
      'It provides the original evidence that study data are accurate and verifiable',
      [
        ['It is mainly decorative paperwork', 'Source records are central to data integrity.', 'If it is not documented, it is hard to verify.'],
        ['It replaces the case report form', 'CRFs summarize/transmit data; source supports verification.', 'Understand the chain from source to entered data.'],
        ['It is only needed after a study fails', 'Source documentation is routine quality infrastructure.', 'Build inspection readiness from day one.'],
      ]),
    makeSimpleQuestion(8004, 'Clinical Research', 'Safety Lagoon', 'Adverse event handling',
      'A participant reports a new serious symptom during a trial. What should the coordinator prioritize?',
      'Ensure clinical escalation and capture/report the event according to protocol and regulations',
      [
        ['Wait until the next scheduled visit', 'Serious symptoms may need immediate attention.', 'Participant safety comes first.'],
        ['Decide alone whether it was caused by the drug', 'Causality assessment is not solely the coordinator’s call.', 'Escalate to the investigator and follow reporting workflow.'],
        ['Ignore it if it seems unrelated', 'Unrelated events may still require documentation.', 'Capture first, assess through the proper process.'],
      ]),
  ],
  supplyChain: [
    makeSimpleQuestion(9001, 'Supply Chain', 'Forecast Dock', 'Forecast bias',
      'A demand forecast is consistently below actual demand for eight weeks. What problem should you suspect?',
      'Forecast bias, because the errors lean in one direction instead of canceling out',
      [
        ['Random noise only', 'Random errors should not consistently miss in the same direction.', 'Look for systematic bias when misses have a pattern.'],
        ['Perfect safety stock policy', 'Stock policy does not explain a persistent forecast miss.', 'Separate forecast accuracy from inventory buffers.'],
        ['A lower lead time', 'Lead time affects replenishment timing, not the definition of forecast bias.', 'Name the pattern in the forecast errors.'],
      ]),
    makeSimpleQuestion(9002, 'Supply Chain', 'Inventory Reef', 'Safety stock',
      'A supplier becomes less reliable and lead-time variability increases. What usually happens to required safety stock?',
      'It increases, because uncertainty during replenishment is higher',
      [
        ['It decreases because the supplier is slower', 'More uncertainty generally requires more buffer, not less.', 'Safety stock protects against variability.'],
        ['It becomes zero', 'Unreliable supply makes zero buffer riskier.', 'Match buffers to variability and service targets.'],
        ['It only depends on package color', 'Package color is not an inventory driver unless it changes demand or handling.', 'Focus on demand, lead time, service level, and variability.'],
      ]),
    makeSimpleQuestion(9003, 'Supply Chain', 'Bottleneck Swamp', 'Constraint thinking',
      'A factory has five steps. Four steps can process 100 units/hour, but one step processes 60 units/hour. What is the system bottleneck?',
      'The 60 units/hour step',
      [
        ['The first step, always', 'The bottleneck is the limiting capacity, not automatically the first station.', 'Find the narrowest throughput point.'],
        ['All steps equally', 'Capacity is not equal here.', 'The slowest effective step constrains output.'],
        ['The warehouse after production', 'The stated production constraint is inside the process.', 'Use the data given before inventing a new constraint.'],
      ]),
    makeSimpleQuestion(9004, 'Supply Chain', 'Expedite Lagoon', 'Expediting tradeoff',
      'A customer order is late, and a manager wants to expedite it by interrupting the current production schedule. What tradeoff should you consider?',
      'Helping one urgent order may delay other orders and reduce overall schedule stability',
      [
        ['Expediting has no downside', 'Rush changes often create knock-on delays.', 'Consider system-wide impact, not one order in isolation.'],
        ['Late orders should always be canceled', 'Cancellation is a commercial decision, not the default operational fix.', 'Evaluate options and consequences.'],
        ['Only accounting should decide', 'Costs matter, but operations needs to assess capacity and schedule effects.', 'Use cross-functional judgment.'],
      ]),
  ],
  technicalSales: [
    makeSimpleQuestion(10001, 'Technical Sales', 'Discovery Dock', 'Discovery call',
      'A prospect asks for a product demo immediately, but you do not yet know their problem. What is the strongest next move?',
      'Ask discovery questions to understand pain, use case, success criteria, and stakeholders before tailoring the demo',
      [
        ['Show every feature in the product', 'Feature tours are easy to forget and hard to connect to value.', 'Demo around the customer’s problem.'],
        ['Quote the highest price first', 'Pricing without context can derail qualification.', 'Understand value and fit before commercial detail.'],
        ['Avoid technical questions entirely', 'Technical sales requires enough technical depth to qualify and guide fit.', 'Balance discovery with credible technical conversation.'],
      ]),
    makeSimpleQuestion(10002, 'Technical Sales', 'Objection Reef', 'Security objection',
      'A technical buyer says, “We cannot use this unless it meets our security requirements.” What should you do?',
      'Clarify the specific requirements and map them to documented controls or gaps',
      [
        ['Say “we are secure” and move on', 'Generic reassurance does not satisfy technical risk review.', 'Use evidence: docs, certifications, architecture, and known gaps.'],
        ['Ignore the buyer and talk only to finance', 'Security can block a deal even when budget exists.', 'Treat technical blockers as real buying criteria.'],
        ['Promise any feature they ask for', 'Overpromising damages trust and delivery.', 'Clarify, verify, then commit carefully.'],
      ]),
    makeSimpleQuestion(10003, 'Technical Sales', 'Value Cove', 'ROI story',
      'A customer likes the product but asks why it is worth the cost. What makes the best ROI answer?',
      'Tie the product to measurable business impact such as time saved, risk reduced, or revenue gained',
      [
        ['List internal engineering details only', 'Technical detail helps, but ROI needs customer value.', 'Translate features into outcomes.'],
        ['Say competitors cost more', 'Competitive pricing can help, but value should stand on its own.', 'Anchor the answer in the customer’s economics.'],
        ['Offer a random discount immediately', 'Discounting before value is established weakens the deal.', 'Build the value case first.'],
      ]),
    makeSimpleQuestion(10004, 'Technical Sales', 'Pilot Lagoon', 'Pilot success criteria',
      'A prospect agrees to a pilot. What should you define before it starts?',
      'Clear success criteria, timeline, owners, data needed, and decision process',
      [
        ['Only the kickoff meeting time', 'A kickoff is not enough to make a pilot evaluable.', 'Define what success means and who decides.'],
        ['A vague hope that users like it', 'Vague pilots drift and are hard to close.', 'Make the evaluation concrete.'],
        ['The renewal discount', 'Renewal terms are premature if the pilot value is undefined.', 'First set up a fair test.'],
      ]),
  ],
  uxResearch: [
    makeSimpleQuestion(11001, 'UX Research', 'Interview Dock', 'Leading questions',
      'In a user interview, which question is least biased?',
      '“Can you walk me through the last time you tried to do this?”',
      [
        ['“You found this easy, right?”', 'This pushes the participant toward agreement.', 'Ask for behavior and stories, not approval.'],
        ['“Would you love this feature?”', 'Hypothetical enthusiasm is weak evidence.', 'Probe actual past behavior and needs.'],
        ['“Why is our design better?”', 'This assumes the design is better.', 'Do not bake the answer into the question.'],
      ]),
    makeSimpleQuestion(11002, 'UX Research', 'Usability Reef', 'Think-aloud testing',
      'During a usability test, a participant struggles with a task. What should the researcher usually do first?',
      'Observe and ask neutral prompts before rescuing them',
      [
        ['Immediately explain the interface', 'Rescuing too early hides the usability problem.', 'Let the struggle reveal where the design fails.'],
        ['Tell them they are wrong', 'The participant is not the one being tested; the design is.', 'Keep the session psychologically safe.'],
        ['End the study', 'A struggle is useful data unless the participant is distressed or blocked beyond recovery.', 'Probe neutrally and learn.'],
      ]),
    makeSimpleQuestion(11003, 'UX Research', 'Synthesis Swamp', 'Theme building',
      'After eight interviews, three users mention the same workaround. What is the best interpretation?',
      'It may be an emerging pattern worth investigating, but not automatic proof for all users',
      [
        ['It proves every user has the issue', 'Qualitative samples are not usually population estimates.', 'Treat repeated signals as directional evidence.'],
        ['Ignore it because only three people said it', 'Repeated workarounds can reveal important unmet needs.', 'Look for patterns and triangulate.'],
        ['Ship the first solution you think of', 'Insights still need prioritization and design exploration.', 'Move from evidence to hypotheses, not instant certainty.'],
      ]),
    makeSimpleQuestion(11004, 'UX Research', 'Stakeholder Lagoon', 'Research pushback',
      'A stakeholder says, “We already know what users want.” What is a productive research response?',
      'Turn the assumption into a testable question and propose a small study to reduce risk',
      [
        ['Tell them they are definitely wrong', 'That creates defensiveness and does not advance evidence.', 'Convert certainty into a testable assumption.'],
        ['Cancel research forever', 'Confidence is not the same as evidence.', 'Use lightweight research when risk or uncertainty remains.'],
        ['Only ask users if they like the stakeholder’s idea', 'Preference questions can be shallow and biased.', 'Study behavior, context, and decision criteria.'],
      ]),
  ],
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

const tracks: Track[] = [
  {
    id: 'primary',
    title: 'Primary Foundations',
    subtitle: 'Math, reading, logic, and science basics for younger learners.',
    status: 'playable',
    accent: '#2a8f82',
    discipline: 'Academics',
    ageGroup: 'primary',
    icon: <Star size={24} />,
    skills: ['Numbers', 'Reading', 'Logic'],
  },
  {
    id: 'apCalculus',
    title: 'AP Calculus',
    subtitle: 'Limits, derivatives, integrals, and graph-based reasoning.',
    status: 'playable',
    accent: '#2c78a0',
    discipline: 'Mathematics',
    ageGroup: 'high',
    icon: <BookOpen size={24} />,
    skills: ['Derivatives', 'Integrals', 'Graphs'],
  },
  {
    id: 'apBiology',
    title: 'AP Biology',
    subtitle: 'Cells, genetics, natural selection, and core biological systems.',
    status: 'playable',
    accent: '#3c8a65',
    discipline: 'Science',
    ageGroup: 'high',
    icon: <Heart size={24} />,
    skills: ['Cells', 'Genetics', 'Evolution'],
  },
  {
    id: 'apChemistry',
    title: 'AP Chemistry',
    subtitle: 'Moles, acids, reactions, and periodic trends.',
    status: 'playable',
    accent: '#4b78c2',
    discipline: 'Science',
    ageGroup: 'high',
    icon: <FlaskConical size={24} />,
    skills: ['Moles', 'pH', 'Reactions'],
  },
  {
    id: 'apPhysics',
    title: 'AP Physics',
    subtitle: 'Motion, forces, energy, and momentum basics.',
    status: 'playable',
    accent: '#6271c8',
    discipline: 'Science',
    ageGroup: 'high',
    icon: <Target size={24} />,
    skills: ['Kinematics', 'Forces', 'Energy'],
  },
  {
    id: 'apEnglish',
    title: 'AP English Literature',
    subtitle: 'Theme, tone, textual evidence, and figurative language.',
    status: 'playable',
    accent: '#9b5d76',
    discipline: 'Humanities',
    ageGroup: 'high',
    icon: <BookOpen size={24} />,
    skills: ['Theme', 'Tone', 'Analysis'],
  },
  {
    id: 'apHistory',
    title: 'AP U.S. History',
    subtitle: 'DBQs, source use, causation, and contextualization.',
    status: 'playable',
    accent: '#8b6a43',
    discipline: 'Humanities',
    ageGroup: 'high',
    icon: <Map size={24} />,
    skills: ['DBQ', 'Sources', 'Causation'],
  },
  {
    id: 'apEconomics',
    title: 'AP Economics',
    subtitle: 'Elasticity, opportunity cost, supply, and scarcity.',
    status: 'playable',
    accent: '#2f8b92',
    discipline: 'Economics',
    ageGroup: 'high',
    icon: <LineChart size={24} />,
    skills: ['Elasticity', 'Supply', 'Scarcity'],
  },
  {
    id: 'apComputerScience',
    title: 'AP Computer Science',
    subtitle: 'Loops, booleans, algorithms, and arrays.',
    status: 'playable',
    accent: '#b45c36',
    discipline: 'Computing',
    ageGroup: 'high',
    icon: <Code2 size={24} />,
    skills: ['Loops', 'Boolean', 'Algorithms'],
  },
  {
    id: 'alevelMaths',
    title: 'A-level Maths',
    subtitle: 'Functions, gradients, quadratics, and indices.',
    status: 'playable',
    accent: '#4668b5',
    discipline: 'Mathematics',
    ageGroup: 'high',
    icon: <GraduationCap size={24} />,
    skills: ['Functions', 'Quadratics', 'Indices'],
  },
  {
    id: 'alevelBiology',
    title: 'A-level Biology',
    subtitle: 'Osmosis, enzymes, DNA, and gas exchange.',
    status: 'playable',
    accent: '#4a986d',
    discipline: 'Science',
    ageGroup: 'high',
    icon: <Heart size={24} />,
    skills: ['Osmosis', 'Enzymes', 'DNA'],
  },
  {
    id: 'alevelChemistry',
    title: 'A-level Chemistry',
    subtitle: 'Moles, acids, ionic bonding, and exothermic reactions.',
    status: 'playable',
    accent: '#5677c8',
    discipline: 'Science',
    ageGroup: 'high',
    icon: <FlaskConical size={24} />,
    skills: ['Moles', 'Acids', 'Bonding'],
  },
  {
    id: 'alevelPhysics',
    title: 'A-level Physics',
    subtitle: 'Kinematics, power, waves, and momentum.',
    status: 'playable',
    accent: '#6b72c8',
    discipline: 'Science',
    ageGroup: 'high',
    icon: <Target size={24} />,
    skills: ['Motion', 'Power', 'Waves'],
  },
  {
    id: 'alevelEconomics',
    title: 'A-level Economics',
    subtitle: 'Elasticity, inflation, opportunity cost, and equilibrium.',
    status: 'playable',
    accent: '#2e8a98',
    discipline: 'Economics',
    ageGroup: 'high',
    icon: <LineChart size={24} />,
    skills: ['Elasticity', 'Inflation', 'Markets'],
  },
  {
    id: 'alevelHistory',
    title: 'A-level History',
    subtitle: 'Source evaluation, essay structure, causation, and continuity.',
    status: 'playable',
    accent: '#8f6a4a',
    discipline: 'Humanities',
    ageGroup: 'high',
    icon: <Map size={24} />,
    skills: ['Sources', 'Essays', 'Change'],
  },
  {
    id: 'alevelEnglish',
    title: 'A-level English Literature',
    subtitle: 'Theme, close reading, characterization, and comparison.',
    status: 'playable',
    accent: '#a2647d',
    discipline: 'Humanities',
    ageGroup: 'high',
    icon: <BookOpen size={24} />,
    skills: ['Theme', 'Reading', 'Comparison'],
  },
  {
    id: 'alevelComputerScience',
    title: 'A-level Computer Science',
    subtitle: 'Algorithms, binary, variables, and conditionals.',
    status: 'playable',
    accent: '#bc673f',
    discipline: 'Computing',
    ageGroup: 'high',
    icon: <Code2 size={24} />,
    skills: ['Algorithms', 'Binary', 'Logic'],
  },
  {
    id: 'quant',
    title: 'Quant Finance Interview',
    subtitle: 'Probability, game theory, expected value, statistics, and brainteaser stamina.',
    status: 'playable',
    accent: '#1f7a62',
    discipline: 'Finance',
    ageGroup: 'career',
    icon: <LineChart size={24} />,
    skills: ['Bayes', 'EV', 'Backward induction'],
  },
  {
    id: 'series86',
    title: 'Series 86 Exam Prep',
    subtitle: 'Equity research math, valuation, accounting basics, and analyst judgment.',
    status: 'playable',
    accent: '#236f9f',
    discipline: 'Finance',
    ageGroup: 'career',
    icon: <BookOpen size={24} />,
    skills: ['EPS', 'P/E', 'Forecasts'],
  },
  {
    id: 'medical',
    title: 'Medical Reasoning',
    subtitle: 'Triage, diagnostic reasoning, evidence basics, and patient-safety thinking.',
    status: 'playable',
    accent: '#2f8f7a',
    discipline: 'Healthcare',
    ageGroup: 'career',
    icon: <Heart size={24} />,
    skills: ['Triage', 'Evidence', 'Safety'],
  },
  {
    id: 'ml',
    title: 'Data Science / ML Interview Prep',
    subtitle: 'Model intuition, metrics, SQL thinking, experiments, and interview storytelling.',
    status: 'playable',
    accent: '#5d65c9',
    discipline: 'Technology',
    ageGroup: 'university',
    icon: <FlaskConical size={24} />,
    skills: ['Metrics', 'Models', 'A/B tests'],
  },
  {
    id: 'software',
    title: 'Software Engineering Interview Prep',
    subtitle: 'Coding patterns, system design, debugging, architecture, and tradeoff language.',
    status: 'playable',
    accent: '#b45c36',
    discipline: 'Technology',
    ageGroup: 'university',
    icon: <Code2 size={24} />,
    skills: ['DSA', 'Systems', 'Debugging'],
  },
  {
    id: 'research',
    title: 'Research Scientist',
    subtitle: 'Paper reading, experimental design, causal reasoning, and technical communication.',
    status: 'playable',
    accent: '#9561b8',
    discipline: 'Research',
    ageGroup: 'university',
    icon: <Microscope size={24} />,
    skills: ['Papers', 'Causality', 'Methods'],
  },
  {
    id: 'regulatory',
    title: 'Regulatory Affairs',
    subtitle: 'Submission strategy, claims review, change control, and inspection readiness.',
    status: 'playable',
    accent: '#4c7f9f',
    discipline: 'Healthcare',
    ageGroup: 'career',
    icon: <ShieldQuestion size={24} />,
    skills: ['Pathways', 'Claims', 'Audits'],
  },
  {
    id: 'clinicalResearch',
    title: 'Clinical Research Coordinator',
    subtitle: 'Consent, protocol discipline, source data, and participant safety.',
    status: 'playable',
    accent: '#b15d7a',
    discipline: 'Healthcare',
    ageGroup: 'career',
    icon: <Heart size={24} />,
    skills: ['Consent', 'Protocol', 'Safety'],
  },
  {
    id: 'supplyChain',
    title: 'Supply Chain Analyst',
    subtitle: 'Forecasting, inventory buffers, bottlenecks, and operational tradeoffs.',
    status: 'playable',
    accent: '#9a6a2f',
    discipline: 'Operations',
    ageGroup: 'career',
    icon: <Target size={24} />,
    skills: ['Forecasts', 'Inventory', 'Flow'],
  },
  {
    id: 'technicalSales',
    title: 'Technical Sales Engineer Interview Prep',
    subtitle: 'Discovery, objections, ROI stories, pilots, and technical buyer trust.',
    status: 'playable',
    accent: '#a05f8f',
    discipline: 'Commercial',
    ageGroup: 'career',
    icon: <Calculator size={24} />,
    skills: ['Discovery', 'ROI', 'Pilots'],
  },
  {
    id: 'uxResearch',
    title: 'UX Researcher Interview Prep',
    subtitle: 'Interview craft, usability testing, synthesis, and stakeholder influence.',
    status: 'playable',
    accent: '#497d5f',
    discipline: 'Design',
    ageGroup: 'university',
    icon: <Brain size={24} />,
    skills: ['Interviews', 'Usability', 'Synthesis'],
  },
]

const ageOptions: { id: AgeGroup; label: string }[] = [
  { id: 'primary', label: 'Primary' },
  { id: 'high', label: 'High' },
  { id: 'university', label: 'University' },
  { id: 'career', label: 'Career' },
]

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

function answerSet(correct: string, wrong: [string, string, string][]): Answer[] {
  return [
    { id: 'a', label: correct, correct: true },
    ...wrong.map(([label, flaw, reframe], index) => ({
      id: ['b', 'c', 'd'][index],
      label,
      correct: false,
      misconceptions: [
        {
          tempting: 'This answer follows a common shortcut, so it feels plausible at first glance.',
          flaw,
          reframe,
        },
      ],
    })),
  ]
}

function hashString(value: string) {
  let hash = 0
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0
  }
  return hash
}

function shuffledAnswers(answers: Answer[], seed: string) {
  let state = hashString(seed)
  const items = [...answers]

  for (let index = items.length - 1; index > 0; index -= 1) {
    state = (state * 1664525 + 1013904223) >>> 0
    const swapIndex = state % (index + 1)
    ;[items[index], items[swapIndex]] = [items[swapIndex], items[index]]
  }

  return items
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

function remixQuestion(base: Question, seed: number): Question {
  if (seed === 0) return base

  if (base.id === 1 || (base.topic === 'Game theory' && base.title.toLowerCase().includes('pirate'))) {
    const pirateCounts = [5, 7, 9, 11, 15]
    const n = pirateCounts[seed % pirateCounts.length]
    const votesNeeded = Math.ceil(n / 2)
    const extraVotes = votesNeeded - 1
    const keep = 100 - extraVotes
    const paidPirates = Array.from({ length: extraVotes }, (_, index) => 1 + index * 2)
    const unpaidPirates = Array.from({ length: n - 1 }, (_, index) => index + 1).filter(
      (pirate) => !paidPirates.includes(pirate),
    )
    const paidText = paidPirates.map((pirate) => `pirate ${pirate}`).join(', ')
    const unpaidText = unpaidPirates.length ? `${unpaidPirates.map((pirate) => `pirate ${pirate}`).join(', ')} get 0` : 'no other pirates get 0'

    return {
      ...base,
      setup: [
        `${n} pirates must divide 100 gold coins.`,
        `The pirates are numbered by seniority. Pirate ${n} is the most senior and proposes first. Pirate 1 is the least senior.`,
        `After pirate ${n} proposes a split, all ${n} pirates vote. Pirate ${n} gets to vote for their own proposal.`,
        `A proposal passes if at least half the pirates vote yes. With ${n} pirates, that means pirate ${n} needs ${votesNeeded} yes votes total.`,
        `If pirate ${n} fails to get ${votesNeeded} yes votes, pirate ${n} is fed to the sharks. Then pirate ${n - 1} becomes the most senior remaining pirate and makes a new proposal under the same rules.`,
        'A pirate votes yes only if the offer is better than what they expect to get after rejecting the proposal. If the money is tied, they prefer the proposer to be fed to the sharks.',
      ],
      prompt: `What should pirate ${n} offer in the very first proposal, assuming pirate ${n} wants the proposal to pass and wants to keep as many coins as possible?`,
      fieldNote: `Pirate ${n} already supplies one yes vote, so the job is to buy exactly ${extraVotes} more yes votes as cheaply as possible.`,
      mentorHint: `Work backward from the ${n - 1}-pirate game. The cheapest votes come from pirates who would get zero if pirate ${n} is fed to the sharks.`,
      answers: answerSet(
        `Pirate ${n} keeps ${keep}; ${paidText} each get 1; ${unpaidText}`,
        [
          [
            `Pirate ${n} keeps ${100 - (n - 1)}; every lower pirate gets 1`,
            `Pirate ${n} does not need to buy every lower pirate. They only need ${votesNeeded} total yes votes, including their own.`,
            `Count the minimum winning coalition first, then buy only the cheapest extra votes.`,
          ],
          [
            `Pirate ${n} keeps 99; pirate ${n - 1} gets 1; everyone else gets 0`,
            `Pirate ${n - 1} is expensive because they become proposer if pirate ${n} is fed to the sharks.`,
            'Do not buy the next proposer unless their fallback payoff is cheap.',
          ],
          [
            `No proposal can pass; pirate ${n} is fed to the sharks`,
            'Some lower pirates do worse in the fallback state, so they can be bought for one coin.',
            'A no vote is only attractive when the fallback is at least as good as the current offer.',
          ],
        ],
      ),
      solution: `Pirate ${n} needs ${votesNeeded} yes votes. Their own vote counts, so they need ${extraVotes} more. Working backward shows the cheapest voters are ${paidText}, who can each be offered 1 coin. Pirate ${n} keeps ${keep}.`,
    }
  }

  if (base.id === 4 || (base.topic === 'Game theory' && base.title.toLowerCase().includes('tiger'))) {
    const tigerCounts = [5, 6, 11, 20, 101]
    const n = tigerCounts[seed % tigerCounts.length]
    const eaten = n % 2 === 1

    return {
      ...base,
      setup: [
        `There are ${n} rational tigers and exactly one sheep on an island.`,
        'Any tiger may eat the sheep, but a tiger that eats the sheep immediately becomes a sheep.',
        'Tigers prefer eating sheep to eating grass, but survival matters more than lunch.',
        'Every tiger knows all the other tigers are rational and can reason forward.',
      ],
      prompt: `With ${n} tigers, will the original sheep be eaten?`,
      mentorHint: 'Check n = 1, 2, 3, 4. The answer flips every time you add one tiger.',
      answers: answerSet(
        eaten ? 'Yes, because the number of tigers is odd' : 'No, because the number of tigers is even',
        [
          [
            eaten ? 'No, because there are too many tigers' : 'Yes, because there are many tigers',
            'The total number is not enough by itself. The parity of the number is what controls the induction.',
            'Ask whether the tiger who eats would be safe after becoming a sheep.',
          ],
          [
            'Yes for every number above 3',
            'The pattern does not become permanently yes. It alternates forever.',
            'Each added tiger flips whether eating is safe.',
          ],
          [
            'No for every number above 3',
            'Five tigers is already a counterexample: eating leaves four tigers, where the sheep is safe.',
            'Build the cases upward instead of reasoning from crowd size.',
          ],
        ],
      ),
      solution: `The pattern alternates: 1 tiger eats, 2 do not, 3 do, 4 do not. Since ${n} is ${eaten ? 'odd' : 'even'}, the sheep ${eaten ? 'is' : 'is not'} eaten.`,
    }
  }

  if (base.topic === 'Probability') {
    const cases = [
      [2, 92, 88],
      [5, 85, 94],
      [10, 91, 89],
      [15, 93, 90],
      [25, 90, 93],
    ]
    const [prevalence, sensitivity, specificity] = cases[seed % cases.length]
    const p = prevalence / 100
    const sens = sensitivity / 100
    const spec = specificity / 100
    const posterior = (p * sens) / (p * sens + (1 - p) * (1 - spec))
    const rounded = Math.round(posterior * 1000) / 10

    return {
      ...base,
      setup: [
        `The event occurs in ${prevalence}% of cases.`,
        `The test is ${sensitivity}% sensitive, so it catches ${sensitivity}% of true cases.`,
        `The test is ${specificity}% specific, so ${100 - specificity}% of non-cases falsely test positive.`,
        'You observe one positive test result.',
      ],
      prompt: 'After a positive result, roughly what is the probability the event is actually present?',
      mentorHint: 'Use a crowd of 10,000 cases and count true positives and false positives.',
      answers: answerSet(
        `About ${rounded}%`,
        [
          [
            `About ${sensitivity}%`,
            'That is sensitivity, or P(positive | event), not P(event | positive).',
            'Reverse the conditioning by building the positive bucket.',
          ],
          [
            `About ${prevalence}%`,
            'That ignores the information from the positive test result.',
            'The posterior should update away from the base rate.',
          ],
          [
            'About 50%',
            'This guesses uncertainty instead of counting the true-positive and false-positive groups.',
            'Use counts so the false positives are visible.',
          ],
        ],
      ),
      solution: `P(event | positive) = (${p.toFixed(2)} x ${sens.toFixed(2)}) / [(${p.toFixed(2)} x ${sens.toFixed(2)}) + (${(1 - p).toFixed(2)} x ${(1 - spec).toFixed(2)})] = about ${rounded}%.`,
    }
  }

  if (base.topic === 'Expected value') {
    const cases = [
      [120, 25, 30],
      [150, 60, 40],
      [70, 18, 10],
      [90, 55, 50],
      [140, 50, 35],
    ]
    const [loss, gain, rainPercent] = cases[seed % cases.length]
    const ev = Math.round((1 - rainPercent / 100) * gain - (rainPercent / 100) * loss)

    return {
      ...base,
      setup: [
        'A trader is considering a one-period weather-linked trade.',
        `If it rains, the trader loses $${loss}.`,
        `If it does not rain, the trader gains $${gain}.`,
        `The probability of rain is ${rainPercent}%, so the probability of no rain is ${100 - rainPercent}%.`,
      ],
      prompt: 'What is the expected payoff of the trade?',
      mentorHint: 'Weight the loss and gain by their probabilities, then add them with signs.',
      answers: answerSet(
        `${ev >= 0 ? '+$' : '-$'}${Math.abs(ev)}`,
        [
          [
            `+$${Math.round((1 - rainPercent / 100) * gain)}`,
            'This only prices the no-rain upside and drops the loss branch.',
            'Expected value must include every possible outcome.',
          ],
          [
            `-$${Math.round((rainPercent / 100) * loss)}`,
            'This only prices the rainy downside and drops the gain branch.',
            'Add both weighted branches.',
          ],
          [
            `${gain - loss >= 0 ? '+$' : '-$'}${Math.abs(Math.round((gain - loss) / 2))}`,
            'This averages the two payoffs as if rain and no rain are equally likely.',
            'Use the stated probabilities, not a 50-50 shortcut.',
          ],
        ],
      ),
      solution: `Expected payoff = ${((100 - rainPercent) / 100).toFixed(2)} x ${gain} - ${(rainPercent / 100).toFixed(2)} x ${loss} = ${ev}.`,
    }
  }

  if (base.topic === 'Statistics') {
    const cases = [
      [4, 4],
      [9, 9],
      [16, 8],
      [25, 5],
      [36, 12],
    ]
    const [variance, n] = cases[seed % cases.length]
    const answer = variance / n

    return {
      ...base,
      setup: [
        `You have ${n} independent observations.`,
        `Each observation has variance ${variance}.`,
        'You take the simple average of those observations.',
      ],
      prompt: 'What is the variance of the sample mean?',
      fieldNote: 'Averaging independent noise reduces variance by a factor of n.',
      mentorHint: 'For independent observations, Var(mean) = Var(single observation) / n.',
      answers: answerSet(
        `${answer}`,
        [
          [
            `${variance}`,
            'That is the variance of one observation, not the average.',
            'Averaging independent draws reduces variance.',
          ],
          [
            `${Math.sqrt(answer)}`,
            'That is the standard deviation scale, not the variance scale.',
            'Do not take the square root unless the question asks for standard deviation.',
          ],
          [
            `${variance / (n * n)}`,
            'This keeps the n squared from one algebra step but forgets there are n independent terms in the sum.',
            'Expand Var((1/n) sum Xi): the n terms leave variance divided by n.',
          ],
        ],
      ),
      solution: `Var(mean) = ${variance} / ${n} = ${answer}.`,
    }
  }

  return base
}

function rewordQuestion(base: Question, mode: number): Question {
  if (mode === 0) return base

  if (mode === 1) {
    return {
      ...base,
      briefing:
        'Same question, stripped down. First identify what is being asked, then list the givens, then choose the answer that follows from those givens.',
      setup: [
        `Question type: ${base.topic}.`,
        `Goal: ${base.prompt}`,
        ...(base.setup ?? []),
      ],
      prompt:
        'Using only the setup above, which answer is correct? Ignore which answer feels most familiar and follow the quantities step by step.',
      fieldNote: `Breakdown version: ${base.fieldNote}`,
    }
  }

  const narrativeByTopic: Record<Topic, string> = {
    'Game theory':
      'Story version. Imagine every character can see the next version of the game before voting. Nobody votes from loyalty; they vote from their fallback.',
    Probability:
      'Story version. Picture a crowd being sorted into buckets. The answer lives inside the bucket of positive results, not inside the headline accuracy number.',
    'Expected value':
      'Story version. The trade has two possible futures. Price the whole thing by giving each future its probability-weighted share of the final average.',
    Statistics:
      'Story version. Think of the formula as a machine: identify the object being estimated, the noise around it, and how averaging or projection changes that noise.',
    ML:
      'Story version. Treat the model like a tool with failure modes. Ask what it optimizes, where it is tested, and what kind of mistake matters most.',
    Software:
      'Story version. Think like the person who will maintain the system later. Identify the constraint, choose the simplest useful tool, and name the tradeoff.',
    Research:
      'Story version. Read the claim like a scientist: what question is being asked, what evidence supports it, and what uncertainty remains?',
    Medical:
      'Story version. Start with safety, then evidence. Identify the risk, the diagnostic idea, and what decision the information supports.',
    'Series 86':
      'Story version. Think like an equity research associate: connect the financial concept to the company driver, then compute the cleanest version.',
    Regulatory:
      'Story version. Think like the person protecting launch from avoidable compliance bruises: clarify the pathway, evidence, claim, or record before anyone sprints.',
    'Clinical Research':
      'Story version. Picture the trial site on a busy day. The answer should protect the participant, preserve the protocol, and leave a clean evidence trail.',
    'Supply Chain':
      'Story version. Follow the flow of goods like water through a reef. Find the constraint, the uncertainty, or the tradeoff that changes the whole system.',
    'Technical Sales':
      'Story version. You are the bridge between a buyer with a real problem and a product with limits. Earn trust by diagnosing before pitching.',
    'UX Research':
      'Story version. The user is not on trial; the design is. Ask what behavior reveals, what evidence supports, and what assumption needs testing.',
    AP:
      'Story version. Treat this like a timed AP section: identify the tested concept fast, remove distractors, and justify the answer with one clear principle.',
    'A-level':
      'Story version. Work methodically: define the rule, apply the formula cleanly, and check units or logic before locking your answer.',
    Primary:
      'Story version. Keep it simple and concrete. Use clear clues, basic patterns, and one-step reasoning to choose the best answer.',
  }

  return {
    ...base,
    briefing: narrativeByTopic[base.topic],
    setup: base.setup,
    prompt: `In plain language: ${base.prompt}`,
    fieldNote: `Narrative version: ${base.fieldNote}`,
  }
}

function App() {
  const [progress, setProgress] = useState(loadProgress)
  const [mode, setMode] = useState<'daily' | 'practice' | 'doom' | 'podcast'>('daily')
  const [selectedTrack, setSelectedTrack] = useState<string | null>(null)
  const [showWelcome, setShowWelcome] = useState(true)
  const [welcomeCharacter] = useState(loadWelcomeCharacter)
  const [welcomeLine] = useState(loadWelcomeLine)
  const [selectedAge, setSelectedAge] = useState<AgeGroup>('career')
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

  const selectedTrackInfo = tracks.find((track) => track.id === selectedTrack) ?? tracks[0]
  const courseQuestions = selectedTrack === 'quant' || !selectedTrack
    ? questions
    : courseTestQuestions[selectedTrack] ?? questions
  const dailyQuestions = useMemo(() => courseQuestions.slice(0, 4), [courseQuestions])
  const activeSet = mode === 'daily' ? dailyQuestions : courseQuestions
  const baseQuestion = activeSet[index % activeSet.length]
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
  const ageFilteredTracks = tracks.filter((track) => track.ageGroup === selectedAge)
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

  const mood = selected ? (isCorrect ? 'win' : 'oops') : showHint ? 'thinking' : 'neutral'
  const dailyQuote = dailyQuotes[0]

  if (showWelcome) {
    return (
      <main>
        <section className="welcome-page" aria-label="Welcome to Floe Cuttlefish">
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
                className={selectedAge === option.id ? 'active' : ''}
                onClick={() => {
                  setSelectedAge(option.id)
                  setSelectedDiscipline('All')
                }}
                type="button"
              >
                {option.label}
              </button>
            ))}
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
      <main>
        <section className="landing-hero">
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

        <section className="track-select" aria-label="Select a career path track">
          <div className="section-heading">
            <p className="eyebrow">Choose your track</p>
            <h2>What are we training for?</h2>
          </div>
          <div className="course-browser" aria-label="Browse all courses by discipline">
            <div className="course-browser-heading">
              <div>
                <p className="eyebrow">By discipline</p>
                <h3>All available courses</h3>
              </div>
              <span>{visibleTracks.length} available</span>
            </div>
            <div className="discipline-tabs" role="tablist" aria-label="Filter courses by discipline">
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
              <p className="no-course">No matching path in this age stage yet. Try another discipline.</p>
            )}
          </div>
          <div className="track-suggestion">
            <p className="eyebrow">Missing something?</p>
            <p>Don&apos;t see the course you want? Make a suggestion and we&apos;ll see if we can add it.</p>
            <textarea
              className="track-suggestion-box"
              placeholder="Suggest a path, track, topic, or strange new obsession..."
              aria-label="Suggest a new learning track"
              rows={4}
            />
          </div>
        </section>
      </main>
    )
  }

  return (
    <main>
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
            <h3>{selectedTrack === 'quant' ? 'Interview readiness' : 'Course readiness'}</h3>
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
                <p>{question.prompt}</p>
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
                  <span>{answer.label}</span>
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
