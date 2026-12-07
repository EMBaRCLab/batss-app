import { describe, expect, test } from 'vitest'

import { stepState } from './stepper-state'

const states = (
  currentStep: number,
  reachedStep: number,
  allowAnyStep = false,
  blockedStep: number | null = null
): string[] =>
  [0, 1, 2, 3, 4].map((index) => {
    const { completed, active, clickable } = stepState(index, {
      currentStep,
      reachedStep,
      allowAnyStep,
      blockedStep
    })
    if (active) return 'active'
    if (completed) return 'done'
    return clickable ? 'open' : 'unreached'
  })

const lockedSteps = (
  currentStep: number,
  reachedStep: number,
  allowAnyStep: boolean,
  blockedStep: number | null
): boolean[] =>
  [0, 1, 2, 3, 4].map(
    (index) => stepState(index, { currentStep, reachedStep, allowAnyStep, blockedStep }).locked
  )

const flags = (
  key: 'completed' | 'active' | 'clickable' | 'hasErrors',
  currentStep: number,
  reachedStep: number,
  allowAnyStep: boolean,
  blockedStep: number | null
): boolean[] =>
  [0, 1, 2, 3, 4].map(
    (index) => stepState(index, { currentStep, reachedStep, allowAnyStep, blockedStep })[key]
  )

describe('stepState', () => {
  test('a first visit: steps before the current one are done, later ones unreached', () => {
    expect(states(2, 2)).toEqual(['done', 'done', 'active', 'unreached', 'unreached'])
  })

  test('going back keeps the steps already reached clickable', () => {
    expect(states(0, 4)).toEqual(['active', 'done', 'done', 'done', 'open'])
  })

  test('while a run is in progress every step can be clicked', () => {
    expect(states(0, 0, true)).toEqual(['active', 'open', 'open', 'open', 'open'])
  })

  test('every reached step after the blocked step is locked', () => {
    expect(lockedSteps(1, 3, false, 1)).toEqual([false, false, true, true, false])
  })

  test('unreached steps after the blocked step are not locked', () => {
    expect(lockedSteps(0, 2, false, 0)).toEqual([false, true, true, false, false])
  })

  test('the blocked step and the steps before it are never locked', () => {
    expect(lockedSteps(2, 4, false, 2).slice(0, 3)).toEqual([false, false, false])
  })

  test('the blocked step can be after the current step', () => {
    expect(lockedSteps(0, 4, false, 1)).toEqual([false, false, true, true, true])
  })

  test('blocked step 0 is a real value: reached steps 1 to 4 are locked', () => {
    expect(lockedSteps(0, 4, false, 0)).toEqual([false, true, true, true, true])
  })

  test('no step is locked when no step is blocked', () => {
    expect(lockedSteps(1, 4, false, null)).toEqual([false, false, false, false, false])
  })

  test('no step is locked while a run is in progress, even with a blocked step', () => {
    expect(lockedSteps(1, 1, true, 1)).toEqual([false, false, false, false, false])
  })

  test('steps from the blocked step on are not completed, earlier ones still are', () => {
    expect(flags('completed', 0, 4, false, 2)).toEqual([false, true, false, false, false])
  })

  test('a blocked step does not change which steps are active or clickable', () => {
    expect(flags('active', 0, 4, false, 2)).toEqual(flags('active', 0, 4, false, null))
    expect(flags('clickable', 0, 4, false, 2)).toEqual(flags('clickable', 0, 4, false, null))
  })

  test('only the blocked step has errors', () => {
    expect(flags('hasErrors', 0, 4, false, 2)).toEqual([false, false, true, false, false])
  })

  test('the blocked step has errors when it is the current step', () => {
    expect(flags('hasErrors', 2, 4, false, 2)).toEqual([false, false, true, false, false])
  })

  test('no step has errors when no step is blocked', () => {
    expect(flags('hasErrors', 1, 4, false, null)).toEqual([false, false, false, false, false])
  })

  test('no step has errors while a run is in progress, even with a blocked step', () => {
    expect(flags('hasErrors', 1, 1, true, 1)).toEqual([false, false, false, false, false])
  })

  test('while a run is in progress completed ignores the blocked step', () => {
    expect(flags('completed', 0, 4, true, 2)).toEqual(flags('completed', 0, 4, true, null))
  })
})
