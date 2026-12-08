import { type ReactElement } from 'react'

import { DesignParams } from '@/components/common/design-parameters'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useDesign } from '@/stores/design'

export function DashboardParameters(): ReactElement | null {
  const design = useDesign((s) => s.design)

  if (!design) {
    return null
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Design parameters</h2>
        </CardTitle>
        <CardDescription>Most recently used trial design parameters.</CardDescription>
      </CardHeader>
      <CardContent>
        <DesignParams input={design.input} />
      </CardContent>
    </Card>
  )
}
