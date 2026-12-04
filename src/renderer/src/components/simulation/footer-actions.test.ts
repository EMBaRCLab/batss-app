import { describe, expect, test } from 'vitest'

import { footerActions } from './footer-actions'

const STEP_COUNT = 5
const LAST = STEP_COUNT - 1

const actions = (step: number, isRunning: boolean): string[] =>
  footerActions({ step, stepCount: STEP_COUNT, isRunning })

describe('footerActions when no run is in progress', () => {
  test.each([0, 2, LAST - 1])('step %i shows only Next', (step) => {
    expect(actions(step, false)).toEqual(['next'])
  })

  test('the Review step shows only Run', () => {
    expect(actions(LAST, false)).toEqual(['run'])
  })

  test('Cancel never appears on any step', () => {
    for (let step = 0; step < STEP_COUNT; step++) {
      expect(actions(step, false)).not.toContain('cancel')
    }
  })
})

describe('footerActions while a run is in progress', () => {
  test.each([0, 2, LAST - 1])('step %i shows Cancel then Next', (step) => {
    expect(actions(step, true)).toEqual(['cancel', 'next'])
  })

  test('the Review step shows only Cancel, with no Run or Next', () => {
    expect(actions(LAST, true)).toEqual(['cancel'])
  })

  test('Cancel is present on every step', () => {
    for (let step = 0; step < STEP_COUNT; step++) {
      expect(actions(step, true)).toContain('cancel')
    }
  })
})
