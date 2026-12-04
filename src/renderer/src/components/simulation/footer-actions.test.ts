import { describe, expect, test } from 'vitest'

import { enterKeyAction, footerActions } from './footer-actions'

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

const enter = (step: number, isRunning: boolean, inField: boolean): string =>
  enterKeyAction({ step, stepCount: STEP_COUNT, isRunning, inField })

const ALL_STEPS = [0, 2, LAST - 1, LAST]

describe('enterKeyAction while a run is in progress', () => {
  test.each(ALL_STEPS)('step %i leaves Enter to the browser in a field', (step) => {
    expect(enter(step, true, true)).toBe('default')
  })

  test.each(ALL_STEPS)('step %i leaves Enter to the browser outside a field', (step) => {
    expect(enter(step, true, false)).toBe('default')
  })
})

describe('enterKeyAction outside a single-line field (button, textarea, other)', () => {
  test.each(ALL_STEPS)(
    'step %i leaves Enter to the browser so the focused button is pressed or a line is added',
    (step) => {
      expect(enter(step, false, false)).toBe('default')
    }
  )
})

describe('enterKeyAction in a single-line field', () => {
  test('on the Review step Enter is ignored so it cannot start a run', () => {
    expect(enter(LAST, false, true)).toBe('ignore')
  })

  test.each([0, 2, LAST - 1])('on step %i Enter triggers the primary action', (step) => {
    expect(enter(step, false, true)).toBe('primary')
  })
})
