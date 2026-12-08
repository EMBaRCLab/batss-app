import { toBlob } from 'html-to-image'
import { ImageDown, Minus, MoreHorizontal } from 'lucide-react'
import { type ReactElement, useRef } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { toast } from '@/components/ui/toast'
import { runExportFileName, saveExport } from '@/lib/download'
import { requestFailed } from '@/lib/error-reference'
import { hasSuperiorOutcome } from '@/lib/results-labels'
import { useDesign, useSelectedEntry } from '@/stores/design'
import { useResultsView } from '@/stores/results-view'

import { ResultsBarChart } from './bar-chart'

export function RunSummaryChart(): ReactElement | null {
  const showTargetLines = useResultsView((state) => state.showTargetLines)
  const setShowTargetLines = useResultsView((state) => state.setShowTargetLines)
  const chartRef = useRef<HTMLDivElement>(null)

  const selectedEntry = useSelectedEntry()
  const designName = useDesign((state) => state.design?.name ?? '')

  const download = async (): Promise<void> => {
    if (!chartRef.current || !selectedEntry) return

    // The card's own background, so a dark-mode export isn't light text on
    // white
    const card = chartRef.current.closest('[data-slot="card"]') ?? document.body
    const backgroundColor = getComputedStyle(card).backgroundColor

    try {
      const image = await toBlob(chartRef.current, {
        pixelRatio: 2, // higher resolution
        backgroundColor
      })

      if (!image) throw new Error('The chart could not be drawn as an image')
      await saveExport(
        runExportFileName(designName, 'chart', selectedEntry.createdAt, 'png'),
        image
      )
    } catch (error) {
      const failure = requestFailed(error, 'chart export', 'Try again.')
      toast.add({ type: 'error', title: "Couldn't export the chart", description: failure.message })
    }
  }

  const result = selectedEntry?.result

  if (!result || result.status !== 'success') {
    return null
  }

  return (
    <Card>
      <CardHeader className="gap-2">
        <div className="flex items-center justify-between">
          <CardTitle>
            <h2>Graphical summary of simulated trial results by treatment effect scenario</h2>
          </CardTitle>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon">
                  <MoreHorizontal />
                  <span className="sr-only">Chart options</span>
                </Button>
              }
            />
            <DropdownMenuContent>
              <DropdownMenuGroup>
                <DropdownMenuLabel>Chart</DropdownMenuLabel>

                <DropdownMenuItem onClick={download}>
                  <ImageDown className="h-4 w-4" />
                  Export chart
                </DropdownMenuItem>
              </DropdownMenuGroup>
              {/* The lines are targets for the Experimental Superior bar,
                  so there's nothing to toggle without a superiority rule */}
              {hasSuperiorOutcome(result.chart) && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Chart options</DropdownMenuLabel>
                    <DropdownMenuCheckboxItem
                      checked={showTargetLines}
                      onCheckedChange={(checked) => setShowTargetLines(checked === true)}
                    >
                      <Minus />
                      Reference line
                    </DropdownMenuCheckboxItem>
                  </DropdownMenuGroup>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <CardDescription>
          The following graph summarizes the probabilities of each trial result by treatment effect
          scenario. The first bar represents the null effect scenario, which assumes no difference
          between the treatment arm and control arm. The second bar represents the target effect
          scenario, using the assumed treatment effect.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div ref={chartRef}>
          <ResultsBarChart data={result.chart} showRefLines={showTargetLines} />
        </div>
      </CardContent>
    </Card>
  )
}
