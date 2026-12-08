import { Table } from 'lucide-react'
import { type ReactElement } from 'react'

import { ResultsEmpty } from '@/components/results/results-empty'
import { RunDesignParameters } from '@/components/results/run-design-params'
import { RunDetailsHeader } from '@/components/results/run-details-header'
import { RunError } from '@/components/results/run-error'
import { RunOutcomeSummary } from '@/components/results/run-outcome-summary'
import { RunSampleSizeSummary } from '@/components/results/run-samplesize-summary'
import { RunSummaryChart } from '@/components/results/run-summary-chart'
import { RunsHistory } from '@/components/results/runs-history'
import { Button } from '@/components/ui/button'
import { useDesign } from '@/stores/design'
import { useNavigation } from '@/stores/navigation'

export default function Results(): ReactElement {
  const navigate = useNavigation((s) => s.navigate)
  const design = useDesign((state) => state.design)

  if (!design || design.results.length === 0) {
    return <ResultsEmpty />
  }

  return (
    // Side by side when there's room (48rem, a container query: it follows
    // the space left whether the sidebar is open or not, and the zoom), each
    // scrolling on its own. Narrower, e.g. at 200% zoom, the run list goes
    // above the details and this scrolls them as one page, so the details
    // keep the full width.
    <div className="@container h-full min-h-0 min-w-0 overflow-y-auto">
      <div className="flex flex-col gap-4 p-6 @3xl:h-full @3xl:flex-row @3xl:gap-0">
        {/* First, so the page's outline starts here and not at the run
            list's h2 */}
        <h1 className="sr-only">Results</h1>

        {/* Run history for this design */}
        <RunsHistory />

        {/* Selected run detail. A div, not <main>: the app layout's
            SidebarInset is already the <main> around every page */}
        <div className="min-w-0 @3xl:min-h-0 @3xl:flex-1 @3xl:overflow-y-auto @3xl:p-6">
          <section className="flex flex-col gap-6">
            <Button className="self-start" variant="link" onClick={() => navigate('table')}>
              <Table />
              See and filter through all runs
            </Button>
            <RunDetailsHeader />

            <RunDesignParameters />

            <RunError />

            <RunOutcomeSummary />
            <RunSummaryChart />
            <RunSampleSizeSummary />
          </section>
        </div>
      </div>
    </div>
  )
}
