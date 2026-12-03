import { type ReactElement } from 'react'

import { HelpPanel, HelpSection } from './help-panel'

// Shown beside the Review step in place of field help, so the user knows
// what Run Trial Simulations will do before they click it.
export function ReviewHelp(): ReactElement {
  return (
    <HelpPanel>
      <p className="leading-relaxed">
        When you click <span className="font-medium text-foreground">Run Trial Simulations</span>:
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
          history and the Results pane opens.
        </li>
      </ol>

      <HelpSection title="Keep your results">
        <p className="leading-relaxed">
          Runs are stored in the design file, so save the design afterwards to keep them. Runs that
          go past the timeout in Settings are stopped automatically.
        </p>
      </HelpSection>
    </HelpPanel>
  )
}
