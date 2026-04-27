import { careerCoreTracks, careerKhanGroups } from './career'
import { highCoreTracks, highKhanGroups, highStageBuckets } from './high'
import { primaryCoreTracks, primaryKhanGroups, primaryStageBuckets } from './primary'
import type { AgeGroup, StageDetail, StageBucketMap } from './types'
import { universityCoreTracks, universityKhanGroups, universityStageBuckets } from './university'

export type { AgeGroup, IconKey, KhanGroupSeed, StageDetail, StageBucketMap, TrackSeed } from './types'

export const ageOptions: { id: AgeGroup; label: string }[] = [
  { id: 'career', label: 'Career hopper' },
  { id: 'primary', label: 'Primary' },
  { id: 'high', label: 'High school' },
  { id: 'university', label: 'University' },
]

export const ageDetailOptions: Record<Exclude<AgeGroup, 'career'>, Array<{ id: StageDetail; label: string }>> = {
  primary: [
    { id: 'primary-early', label: 'Early years' },
    { id: 'primary-year-3', label: 'Year 3' },
    { id: 'primary-year-4', label: 'Year 4' },
    { id: 'primary-year-5', label: 'Year 5' },
    { id: 'primary-year-6', label: 'Year 6' },
  ],
  high: [
    { id: 'high-year-9', label: 'Year 9' },
    { id: 'high-year-10', label: 'Year 10' },
    { id: 'high-year-11', label: 'Year 11' },
    { id: 'high-year-12', label: 'Year 12' },
  ],
  university: [
    { id: 'university-junior', label: 'Junior' },
    { id: 'university-senior', label: 'Senior' },
  ],
}

export const stageBuckets: StageBucketMap = {
  ...primaryStageBuckets,
  ...highStageBuckets,
  ...universityStageBuckets,
}

export const coreTrackSeeds = [
  ...primaryCoreTracks,
  ...highCoreTracks,
  ...universityCoreTracks,
  ...careerCoreTracks,
]

export const khanTrackGroups = [
  ...primaryKhanGroups,
  ...highKhanGroups,
  ...universityKhanGroups,
  ...careerKhanGroups,
]
