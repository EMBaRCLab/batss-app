import { create } from 'zustand'

// How the Results page shows a run, in a store rather than in the chart
// and table so the Word report can follow the same choices. Kept while
// the app is open, across runs and visits to the page; not saved
type ResultsViewState = {
  // The power and type I error target lines on the outcome chart
  showTargetLines: boolean
  // The sample size quantile shown, from 0 to 1
  quantile: number
  setShowTargetLines: (show: boolean) => void
  setQuantile: (quantile: number) => void
}

export const useResultsView = create<ResultsViewState>((set) => ({
  showTargetLines: true,
  quantile: 0.5,
  setShowTargetLines: (showTargetLines) => set({ showTargetLines }),
  setQuantile: (quantile) => set({ quantile })
}))
