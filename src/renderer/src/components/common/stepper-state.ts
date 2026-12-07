export type StepState = {
  /** Reached and left behind, with no errors up to it: shown with a check mark. */
  completed: boolean
  active: boolean
  clickable: boolean
  /**
   * The first step with errors, from the current one on: named so, and
   * shown in red unless it's the current step, whose errors are on show.
   */
  hasErrors: boolean
  /** Reached, but after a step with errors, so it can't be moved to yet. */
  locked: boolean
}

/**
 * How a step shows in the stepper. Every step up to the furthest one
 * reached can be clicked, so going back doesn't shut off the steps after
 * it; while a run is in progress (allowAnyStep) every step can be.
 *
 * blockedStep is the first step with errors, from the current one on
 * (null if none). Neither it nor any step after it is completed, so none
 * of them has a check mark until the errors are fixed. It isn't locked,
 * as that's where the errors are fixed, but every reached step after it
 * is (steps not reached yet can't be clicked anyway). A locked step stays
 * clickable: the click goes to the error instead. Nothing is blocked
 * while a run is in progress, as the form can't be edited then.
 */
export function stepState(
  index: number,
  {
    currentStep,
    reachedStep,
    allowAnyStep,
    blockedStep
  }: {
    currentStep: number
    reachedStep: number
    allowAnyStep: boolean
    blockedStep: number | null
  }
): StepState {
  const active = index === currentStep
  const blocked = !allowAnyStep && blockedStep !== null
  return {
    completed: !active && index < reachedStep && !(blocked && index >= blockedStep),
    active,
    clickable: allowAnyStep || index <= reachedStep,
    hasErrors: blocked && index === blockedStep,
    locked: blocked && index > blockedStep && index <= reachedStep
  }
}
