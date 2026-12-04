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

export type EnterKeyAction = 'default' | 'ignore' | 'primary'

/**
 * What Enter does in the wizard's form. In an input it's Next,
 * like the footer's primary button ('primary'), but on the last step it
 * does nothing ('ignore'): there it would be Run, starting a run that can
 * take hours from typing a number. Anywhere else, and while running, the
 * browser's own handling ('default'): a focused button is pressed (Back
 * goes back, Cancel cancels) and a multi-line field gets a new line.
 */
export function enterKeyAction({
  step,
  stepCount,
  isRunning,
  inField
}: {
  step: number
  stepCount: number
  isRunning: boolean
  // An <input> (a number field or the slider), not a textarea or button
  inField: boolean
}): EnterKeyAction {
  if (isRunning || !inField) return 'default'
  return step === stepCount - 1 ? 'ignore' : 'primary'
}
