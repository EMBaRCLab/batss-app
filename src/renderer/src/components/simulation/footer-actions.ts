export type FooterAction = 'cancel' | 'next' | 'run'

/**
 * The buttons on the right of the wizard's footer, in order. While a run
 * is in progress Cancel is always there, and Next stays on every step but
 * the last, so the locked form can still be stepped through.
 */
export function footerActions({
  step,
  stepCount,
  isRunning
}: {
  step: number
  stepCount: number
  isRunning: boolean
}): FooterAction[] {
  const isLastStep = step === stepCount - 1

  if (isRunning) return isLastStep ? ['cancel'] : ['cancel', 'next']
  return isLastStep ? ['run'] : ['next']
}
