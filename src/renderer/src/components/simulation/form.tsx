import type { SubmitHandler } from '@formisch/react'
import { focus, Form, getDeepErrorEntries, submit, useForm, validate } from '@formisch/react'
import { FIELD_LABELS } from '@shared/field-labels'
import { checkSimulationRunInput } from '@shared/simulation-input-schema'
import type { DesignInput, SimulationRunInput } from '@shared/simulation-types'
import { Info, Play, Square } from 'lucide-react'
import { type ReactElement, type ReactNode, useEffect, useRef, useState } from 'react'

import { Stepper } from '@/components/common/stepper'
import { DecisionRuleSection } from '@/components/simulation/decision-rule-section'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { toast } from '@/components/ui/toast'
import { useTallestHeight } from '@/hooks/use-tallest-height'
import { designSchema, initialDesignInput } from '@/lib/schema'
import { cn } from '@/lib/utils'
import { useEngine } from '@/stores/engine'
import { useSimulation } from '@/stores/simulation'
import { SimulationFormStore } from '@/types/form-types'

import { DecisionRuleHelp } from './decision-rule-help'
import { enterKeyAction, type FooterAction, footerActions } from './footer-actions'
import { FormLockedContext } from './form-locked'
import { OutcomeParametersHelp } from './outcome-parameters-help'
import { OutcomeParametersSection } from './outcome-parameters-section'
import { OutcomeTypeHelp } from './outcome-type-help'
import { OutcomeTypeSection } from './outcome-type-section'
import { ReviewHelp } from './review-help'
import { ReviewSection } from './review-section'
import { SampleSizeHelp } from './sample-size-help'
import { SampleSizeSection } from './sample-size-section'
import { StepAttemptedContext } from './step-errors'
import { StepHelpCard } from './step-help-card'
import { firstInvalidStep, hasAnyFieldError, hasFieldError } from './utils'

type SimulationFormProps = {
  onRun: (input: SimulationRunInput, output: DesignInput) => Promise<void>
  initialInput?: DesignInput
  // Open on the Review step when the values can already run (starting
  // from an earlier run), so everything is in view at once
  startOnReview?: boolean
  // Shown at the top of the form card (e.g. the design name)
  header?: ReactNode
}

type WizardStep = {
  id: string
  title: string
  // Heading for the help card, when it isn't about the step's fields
  helpTitle?: string
  fields: (keyof DesignInput)[]
  render: (form: SimulationFormStore) => ReactElement
  help: (form: SimulationFormStore) => ReactElement
}

const steps: WizardStep[] = [
  {
    id: 'outcome',
    title: FIELD_LABELS.outcomeType,
    fields: ['outcomeType'],
    render: (form) => <OutcomeTypeSection form={form} />,
    help: (form) => <OutcomeTypeHelp form={form} />
  },
  {
    id: 'parameters',
    title: 'Outcome parameters',
    fields: [
      'probability',
      'treatmentEffectType',
      'treatmentEffect',
      'meanOutcome',
      'sd',
      'meanDiff'
    ],
    render: (form) => <OutcomeParametersSection form={form} />,
    help: (form) => <OutcomeParametersHelp form={form} />
  },
  {
    id: 'sample-size',
    title: 'Sample size',
    fields: ['N', 'm0', 'm'],
    render: (form) => <SampleSizeSection form={form} />,
    help: () => <SampleSizeHelp />
  },
  {
    id: 'rules',
    title: 'Decision rules',
    fields: ['decisionRules'],
    render: (form) => <DecisionRuleSection form={form} />,
    help: () => <DecisionRuleHelp />
  },
  {
    id: 'review',
    title: 'Review',
    helpTitle: 'What happens next',
    // Edited here, by Run, as it decides how long a run takes
    fields: ['R'],
    render: (form) => <ReviewSection form={form} />,
    help: () => <ReviewHelp />
  }
]

export function SimulationForm({
  onRun,
  initialInput,
  startOnReview = false,
  header
}: SimulationFormProps): ReactElement {
  const busy = useEngine((s) => s.busy)
  const cancel = useSimulation((s) => s.cancel)
  const isRunning = busy === 'simulation'

  // Run and Cancel replace each other when a run starts or ends, which
  // drops keyboard focus to the page (the focused button is removed). Put
  // it on the footer's first action instead: Cancel while running,
  // otherwise Run or Next.
  // Only when focus was lost, so it never moves focus away from anything.
  const actionsRef = useRef<HTMLDivElement>(null)
  const wasRunning = useRef(isRunning)
  useEffect(() => {
    if (wasRunning.current === isRunning) return
    wasRunning.current = isRunning
    if (document.activeElement === document.body) {
      actionsRef.current?.querySelector('button')?.focus()
    }
  }, [isRunning])
  // A design that can already run (one opened from a file) has every step
  // filled in, so all of them can be visited and show their problems
  const [complete] = useState(
    () => initialInput !== undefined && checkSimulationRunInput(initialInput).success
  )
  const [step, setStep] = useState(startOnReview && complete ? steps.length - 1 : 0)
  // The furthest step reached: it and every step before it stay clickable
  const [reachedStep, setReachedStep] = useState(complete ? steps.length - 1 : 0)
  // Steps where Next (or a jump past them) has been tried, which show all
  // their errors (see step-errors.ts)
  const [attemptedSteps, setAttemptedSteps] = useState<ReadonlySet<number>>(
    () => new Set(complete ? steps.map((_, index) => index) : [])
  )
  const stepHeights = useTallestHeight(steps.length)
  const form = useForm({
    schema: designSchema,
    validate: 'blur',
    revalidate: 'input',
    initialInput: initialInput ?? initialDesignInput
  })

  const goTo = (index: number): void => {
    setStep(index)
    setReachedStep((reached) => Math.max(reached, index))
  }

  /**
   * Checks every step from `from` up to (not including) `to`, marking them
   * as tried so their errors show. Goes to the first with problems and
   * returns false, or returns true if they're all fine.
   */
  const checkSteps = async (from: number, to: number): Promise<boolean> => {
    await validate(form)
    const errors = getDeepErrorEntries(form)
    const invalid = firstInvalidStep(
      from,
      to,
      (index) => !hasAnyFieldError(errors, steps[index].fields)
    )

    const checkedUpTo = invalid ?? to - 1
    setAttemptedSteps((tried) => {
      const next = new Set(tried)
      for (let index = from; index <= checkedUpTo; index++) next.add(index)
      return next
    })

    if (invalid !== null) {
      goTo(invalid)
      // The step's first field with errors, and its first error by its own
      // path: a decision rule's margin or cutoff, not the list holding them.
      // (The type guard tells TypeScript the path isn't the form's own, [].)
      const field = steps[invalid].fields.find((name) => hasFieldError(errors, name))
      const entry = errors.find(
        (error): error is typeof error & { path: Exclude<typeof error.path, readonly []> } =>
          field !== undefined && error.path[0] === field
      )
      // After goTo has rendered: until then the step is inert and can't take focus
      if (entry) requestAnimationFrame(() => focus(form, { path: entry.path }))
      return false
    }
    return true
  }

  const handleStepClick = (index: number): void => {
    // Going back, or looking around while a run is in progress, needs no check
    if (isRunning || index <= step) {
      setStep(index)
      return
    }

    void checkSteps(step, index).then((valid) => {
      if (valid) goTo(index)
    })
  }

  const handleSubmit: SubmitHandler<typeof designSchema> = async (output) => {
    // The same check the main process applies before running, so anything
    // it would refuse is reported here instead
    const checked = checkSimulationRunInput(output)
    if (!checked.success) {
      toast.add({ type: 'error', title: "Can't run this simulation", description: checked.message })
      return
    }

    await onRun(checked.input, output)
  }

  const handleBack = (): void => {
    setStep((current) => Math.max(current - 1, 0))
  }

  const handlePrimaryAction = async (): Promise<void> => {
    if (step < steps.length - 1) {
      if (await checkSteps(step, step + 1)) goTo(step + 1)
      return
    }

    // Run: every step, so a problem on one is shown there rather than
    // the run quietly not starting
    if (await checkSteps(0, steps.length)) submit(form)
  }

  // While a run is in progress the form is locked, so Next only moves on,
  // like clicking the stepper: nothing to check, and the steps reached
  // stay as they were
  const handleNext = (): void => {
    if (isRunning) setStep((current) => Math.min(current + 1, steps.length - 1))
    else void handlePrimaryAction()
  }

  const actionButton = (action: FooterAction): ReactElement => {
    switch (action) {
      case 'cancel':
        return (
          <Button key="cancel" type="button" variant="destructive" onClick={() => cancel()}>
            <Square className="mr-2 h-5 w-5 transition-transform animate-pulse scale-110" /> Cancel
          </Button>
        )
      // Run and Next share a key: Next becomes Run on the last step, and
      // staying the same button keeps keyboard focus on it
      case 'run':
        return (
          <Button key="primary" type="button" onClick={handlePrimaryAction}>
            <Play className="mr-2 h-5 w-5 transition-transform" /> Run trial simulations
          </Button>
        )
      case 'next':
        return (
          // Only navigation while running, like Back, so Cancel stands out
          <Button
            key="primary"
            type="button"
            variant={isRunning ? 'outline' : 'default'}
            onClick={handleNext}
          >
            Next
          </Button>
        )
    }
  }

  const { title, helpTitle = title } = steps[step]
  const help = steps[step].help(form)

  // The first step from here on with errors, if any; the stepper shows the
  // steps after it locked. Reading the form's errors during render
  // subscribes this component to them, so it follows every keystroke
  // without any state of its own.
  const stepperErrors = getDeepErrorEntries(form)
  const blockedStep = firstInvalidStep(
    step,
    steps.length,
    (index) => !hasAnyFieldError(stepperErrors, steps[index].fields)
  )

  return (
    // Both cards size to their content rather than filling the page; once
    // a step is taller than the window, each flex level down to the step
    // body shrinks (min-h-0) and the step body scrolls.
    // Sized by the space the form has, not the window's: with the sidebar
    // open a 1024px window leaves too little for the form and the help card
    // side by side. From 64rem the help card shows, and the stepper keeps
    // its labels; below it the form offers a Help sheet instead.
    <div className="@container/sim flex min-h-0 items-start gap-4">
      <Card className="flex max-h-full min-h-0 min-w-0 flex-1 flex-col">
        {header && <CardHeader className="shrink-0">{header}</CardHeader>}
        <CardContent className="flex min-h-0 flex-col">
          <Form
            id="simulation-form"
            of={form}
            onSubmit={(e) => {
              handleSubmit(e)
            }}
            onKeyDown={(event) => {
              if (event.key !== 'Enter') return

              const action = enterKeyAction({
                step,
                stepCount: steps.length,
                isRunning,
                inField: (event.target as HTMLElement).tagName === 'INPUT'
              })
              if (action === 'default') return

              // Never the browser's own submit of the native <form>: Enter
              // either does nothing or goes through the same
              // validate-then-advance path as the Next/Run button
              event.preventDefault()
              if (action === 'primary') void handlePrimaryAction()
            }}
            className="flex min-h-0 flex-col"
          >
            <Stepper
              steps={steps}
              currentStep={step}
              reachedStep={reachedStep}
              onStepClick={handleStepClick}
              allowAnyStep={isRunning}
              blockedStep={blockedStep}
              className="shrink-0 pb-6"
            />
            <Separator className="h-px" />
            <div
              className="min-h-0 overflow-y-auto"
              // As tall as the tallest step so the footer stays put, but
              // free to shrink (min-h-0) when the window is shorter; it
              // only scrolls if the current step doesn't fit
              style={{ height: stepHeights.tallest || undefined }}
            >
              {/* Read-only while running, so the form keeps matching the run in
                  progress. See form-locked.ts for the Base UI controls. */}
              <fieldset disabled={isRunning} className="min-w-0">
                <FormLockedContext value={isRunning}>
                  {/* Every step is rendered, so each one's natural height can
                      be measured (padding included) for the box above. Only
                      the current one takes up space; the rest collapse to
                      zero height, invisible and inert (no clicks, focus or
                      screen reader), so they never add to what scrolls. */}
                  <div className="grid">
                    {steps.map((wizardStep, index) => (
                      <div
                        key={wizardStep.id}
                        inert={index !== step}
                        className={cn(
                          'col-start-1 row-start-1 min-w-0',
                          index !== step && 'invisible h-0 overflow-hidden'
                        )}
                      >
                        <div ref={stepHeights.ref(index)} className="p-6">
                          <StepAttemptedContext value={attemptedSteps.has(index)}>
                            {wizardStep.render(form)}
                          </StepAttemptedContext>
                        </div>
                      </div>
                    ))}
                  </div>
                </FormLockedContext>
              </fieldset>
            </div>

            <div className="shrink-0 pb-4 @5xl/sim:hidden">
              <Sheet>
                <SheetTrigger
                  render={
                    <Button variant="outline" size="sm">
                      <Info /> Help
                    </Button>
                  }
                />
                <SheetContent side="right" className="sm:max-w-md">
                  <SheetHeader>
                    <SheetTitle>{helpTitle}</SheetTitle>
                  </SheetHeader>
                  <ScrollArea className="min-h-0 flex-1 px-6 pb-6">{help}</ScrollArea>
                </SheetContent>
              </Sheet>
            </div>

            {/* On its own line, so Back and the buttons always fit on one row */}
            {isRunning && (
              <p className="shrink-0 pb-2 text-xs text-muted-foreground">
                Editing is paused while the simulation runs.
              </p>
            )}

            <div className="flex shrink-0 items-center justify-between gap-2 border-t pt-4">
              <Button type="button" variant="outline" disabled={step === 0} onClick={handleBack}>
                Back
              </Button>

              <div ref={actionsRef} className="flex gap-2">
                {footerActions({ step, stepCount: steps.length, isRunning }).map(actionButton)}
              </div>
            </div>
          </Form>
        </CardContent>
      </Card>

      <StepHelpCard title={helpTitle}>{help}</StepHelpCard>
    </div>
  )
}
