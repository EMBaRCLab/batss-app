import { afterEach, expect, test } from 'vitest'

import { useResultsView } from './results-view'

afterEach(() => {
  useResultsView.setState({ showTargetLines: true, quantile: 0.5 })
})

test('starts with the target lines shown and the median', () => {
  expect(useResultsView.getState().showTargetLines).toBe(true)
  expect(useResultsView.getState().quantile).toBe(0.5)
})

test('hides and shows the target lines', () => {
  useResultsView.getState().setShowTargetLines(false)
  expect(useResultsView.getState().showTargetLines).toBe(false)
  useResultsView.getState().setShowTargetLines(true)
  expect(useResultsView.getState().showTargetLines).toBe(true)
})

test('changes the quantile without touching the target lines', () => {
  useResultsView.getState().setQuantile(0.8)
  expect(useResultsView.getState().quantile).toBe(0.8)
  expect(useResultsView.getState().showTargetLines).toBe(true)
})
