import { type ReactElement } from 'react'

// What leaves the computer, so nobody has to find out from a firewall.
// Keep in step with the checks run at launch: update.ts (GitHub releases)
// and runtime/bootstrap.ts (CRAN and R-INLA package versions).
export function AboutPrivacy(): ReactElement {
  return (
    <section className="w-full max-w-xl justify-self-center text-left">
      <h2 className="mb-3 text-center text-sm font-semibold text-muted-foreground">Your data</h2>
      <p className="text-sm text-muted-foreground">
        Your designs and results stay on this computer. Each time it starts, BATSS Studio checks
        GitHub for a newer version of the app, and CRAN and the R-INLA repository for updates to the
        R packages it uses. These checks show your IP address and which operating system you use,
        but send nothing about your designs.
      </p>
    </section>
  )
}
