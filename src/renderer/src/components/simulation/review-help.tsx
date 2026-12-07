import { FIELD_LABELS } from '@shared/field-labels'
import { type ReactElement } from 'react'

import { HelpPanel, HelpSection } from './help-panel'

// Shown beside the Review step in place of field help, so the user knows
// what Run trial simulations will do before they click it.
export function ReviewHelp(): ReactElement {
  return (
    <HelpPanel>
      <p className="leading-relaxed">
        When you click <span className="font-medium text-foreground">Run trial simulations</span>:
      </p>

      <ol className="list-decimal space-y-3 pl-5 leading-relaxed">
        <li>
          Trial simulations will begin. A progress bar will indicate when target and null treatment
          effect scenario simulations are complete.
        </li>
        <li>
          During simulations, you can continue to click through the application, however, you cannot
          edit your design parameters. If you need to make changes, click Cancel and update your
          design.
        </li>
        <li>
          When the simulations are complete, the completed run is added to this design&apos;s
          history and the Results page opens.
        </li>
      </ol>

      <HelpSection title={FIELD_LABELS.R}>
        <p className="leading-relaxed">
          The number of trial simulations used to evaluate the operating characteristics of the
          design. At least 1,000 simulations are recommended for reliable estimates, but smaller
          values may be useful during model development or tuning to reduce computation time.
        </p>
      </HelpSection>

      <HelpSection title="Keep your results">
        <p className="leading-relaxed">
          Runs are stored in the design file, so save the design afterwards to keep them. Runs that
          go past the timeout in Settings are stopped automatically.
        </p>
      </HelpSection>
    </HelpPanel>
  )
}
