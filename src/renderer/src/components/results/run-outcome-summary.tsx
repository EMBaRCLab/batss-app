import { type ReactElement } from 'react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useSelectedEntry } from '@/stores/design'

import { SummaryTable } from './summary-table'

export function RunOutcomeSummary(): ReactElement | null {
  const selectedEntry = useSelectedEntry()

  const result = selectedEntry?.result

  if (!result || result.status !== 'success') {
    return null
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Simulated trial results by treatment effect scenario</CardTitle>
        <CardDescription>
          The following table summarizes the probabilities of each trial result by treatment effect
          scenario. The first column represents the null effect scenario, which assumes no
          difference between the treatment arm and control arm. The second column represents the
          target effect scenario, using the assumed treatment effect.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <SummaryTable rows={result.table} />
      </CardContent>
    </Card>
  )
}
