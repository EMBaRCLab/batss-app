import { type ReactElement } from 'react'

// Under both outcome types' headings, so it's said the same way for each
export function OutcomeParametersIntro(): ReactElement {
  return (
    <p className="text-sm text-muted-foreground">
      These parameters define how trial data will be simulated. Data will be generated under two
      scenarios - (1) a null treatment effect, assuming no difference between the treatment arm and
      control arm, and (2) a target treatment effect, specified below.
    </p>
  )
}
