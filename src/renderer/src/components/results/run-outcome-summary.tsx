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
        <CardTitle>
          <h2>Simulated trial results by treatment effect scenario</h2>
        </CardTitle>
        <CardDescription>
          The following table summarizes the probabilities of each trial result by treatment effect
          scenario. The null effect scenario column shows trial results when assuming no difference
          between the treatment arm and control arm. The target effect scenario column shows trial
          results when using the assumed treatment effect.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <SummaryTable rows={result.table} />
      </CardContent>
    </Card>
  )
}
