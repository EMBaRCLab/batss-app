import { describe, expect, test } from 'vitest'

import { getTreatmentEffectValueLabel } from './design-options'

describe('getTreatmentEffectValueLabel', () => {
  test.each([
    ['oddsRatio', 'Target odds ratio'],
    ['riskDifference', 'Target risk difference'],
    ['riskRatio', 'Target risk ratio']
  ] as const)('names the %s value box "%s"', (effect, expected) => {
    expect(getTreatmentEffectValueLabel(effect)).toBe(expected)
  })

  test('returns undefined when no effect has been chosen', () => {
    expect(getTreatmentEffectValueLabel(undefined)).toBeUndefined()
  })
})
