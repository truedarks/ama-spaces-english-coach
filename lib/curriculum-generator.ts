// Rule-based curriculum generator (NO AI)

import { FILLER_WORDS, ADVANCED_COLLOCATIONS } from './metrics'

export interface BaselineMetrics {
  wpm: number
  fillerFrequency: number
  coverageScore?: number
  phraseComplexity: number
}

export interface ProgramDay {
  week: number
  day: number
  modules: Array<{
    type: 'warmup' | 'chunks' | 'shadowing' | 'retelling' | 'ama_simulation' | 'cold_call'
    duration: number // minutes
    contentIds?: string[]
    difficulty?: number
  }>
}

export interface ProgramPlan {
  duration: number // weeks
  days: ProgramDay[]
}

const WPM_THRESHOLD_LOW = 80
const WPM_THRESHOLD_HIGH = 120
const FILLER_THRESHOLD = 2.0 // fillers per minute
const COVERAGE_THRESHOLD = 40 // percentage

export function generateProgram(baseline: BaselineMetrics, duration: 8 | 12 = 8): ProgramPlan {
  const days: ProgramDay[] = []
  const totalDays = duration * 7 // 7 days per week

  // Determine focus areas based on baseline
  const needsFluencyWork = baseline.wpm < WPM_THRESHOLD_LOW
  const needsFillerReduction = baseline.fillerFrequency > FILLER_THRESHOLD
  const needsRetellingWork = (baseline.coverageScore ?? 100) < COVERAGE_THRESHOLD
  const needsComplexityWork = baseline.phraseComplexity < 30

  for (let week = 1; week <= duration; week++) {
    for (let day = 1; day <= 7; day++) {
      const dayNumber = (week - 1) * 7 + day
      if (dayNumber > totalDays) break

      const modules: ProgramDay['modules'] = []

      // Warm-up (always included)
      modules.push({
        type: 'warmup',
        duration: 3,
      })

      // Week 1-2: Foundation
      if (week <= 2) {
        modules.push({
          type: 'chunks',
          duration: 10,
          difficulty: 1,
        })
        modules.push({
          type: 'shadowing',
          duration: 10,
          difficulty: 1,
        })
        if (needsRetellingWork) {
          modules.push({
            type: 'retelling',
            duration: 10,
            difficulty: 1,
          })
        }
      }

      // Week 3-4: Building fluency
      if (week >= 3 && week <= 4) {
        if (needsFluencyWork) {
          modules.push({
            type: 'shadowing',
            duration: 15,
            difficulty: 2,
          })
        }
        modules.push({
          type: 'chunks',
          duration: 10,
          difficulty: 2,
        })
        if (needsFillerReduction) {
          modules.push({
            type: 'cold_call',
            duration: 5,
            difficulty: 1,
          })
        }
        modules.push({
          type: 'retelling',
          duration: 10,
          difficulty: 2,
        })
      }

      // Week 5-6: AMA focus
      if (week >= 5 && week <= 6) {
        modules.push({
          type: 'chunks',
          duration: 8,
          difficulty: 3,
        })
        modules.push({
          type: 'ama_simulation',
          duration: 15,
          difficulty: 2,
        })
        if (needsComplexityWork) {
          modules.push({
            type: 'chunks',
            duration: 5,
            difficulty: 3,
          })
        }
        modules.push({
          type: 'cold_call',
          duration: 7,
          difficulty: 2,
        })
      }

      // Week 7-8: Advanced practice
      if (week >= 7) {
        modules.push({
          type: 'ama_simulation',
          duration: 20,
          difficulty: 3,
        })
        modules.push({
          type: 'shadowing',
          duration: 10,
          difficulty: 3,
        })
        modules.push({
          type: 'cold_call',
          duration: 10,
          difficulty: 3,
        })
      }

      // Week 9-12: Mastery (if 12-week program)
      if (week >= 9 && duration === 12) {
        modules.push({
          type: 'ama_simulation',
          duration: 25,
          difficulty: 4,
        })
        modules.push({
          type: 'retelling',
          duration: 15,
          difficulty: 4,
        })
        modules.push({
          type: 'cold_call',
          duration: 10,
          difficulty: 4,
        })
      }

      days.push({
        week,
        day,
        modules,
      })
    }
  }

  return {
    duration,
    days,
  }
}

export function getDailySchedule(week: number, day: number, plan: ProgramPlan): ProgramDay | null {
  return plan.days.find(d => d.week === week && d.day === day) || null
}

