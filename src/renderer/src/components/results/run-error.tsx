import { CircleAlert } from 'lucide-react'
import { type ReactElement } from 'react'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useSelectedEntry } from '@/stores/design'

export function RunError(): ReactElement | null {
  const selectedEntry = useSelectedEntry()

  const result = selectedEntry?.result

  if (result?.status === 'error') {
    // Tinted red like the failure on the Simulation page
    // (simulation-status.tsx), so it doesn't read as just another results
    // card. Not role="alert": this is a past run being opened, not news, so
    // it shouldn't interrupt the screen reader each time
    return (
      <Alert
        variant="destructive"
        role={undefined}
        className="border-destructive/50 bg-destructive/10"
      >
        <CircleAlert />
        <AlertTitle>Simulation error</AlertTitle>
        <AlertDescription>{result.message}</AlertDescription>
      </Alert>
    )
  }

  if (result?.status === 'cancelled') {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Simulation cancelled</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground">{result.message}</CardContent>
      </Card>
    )
  }

  return null
}
