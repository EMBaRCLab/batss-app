import { useField } from '@formisch/react'
import { FIELD_LABELS } from '@shared/field-labels'
import { SlidersHorizontal } from 'lucide-react'
import { Fragment, type ReactElement } from 'react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { decisionRuleSummaries, type DesignSnapshot, fieldsFor } from '@/lib/design-fields'
import type { SimulationFormStore } from '@/types/form-types'

import { CoreUsageField } from './core-usage-field'
import { NumericField } from './numeric-field'

type ReviewItem = [label: string, value: string | number | undefined]

const descriptionListClassName = 'grid gap-x-6 gap-y-3 sm:grid-cols-[minmax(12rem,auto)_1fr]'

function ReviewList({ items }: { items: ReviewItem[] }): ReactElement {
  return (
    <dl className={descriptionListClassName}>
      {items.map(([label, value]) => (
        <Fragment key={label}>
          <dt className="font-medium text-muted-foreground">{label}</dt>
          <dd>{value ?? '—'}</dd>
        </Fragment>
      ))}
    </dl>
  )
}

export function ReviewSection({ form }: { form: SimulationFormStore }): ReactElement {
  const outcomeType = useField(form, { path: ['outcomeType'] })
  const probability = useField(form, { path: ['probability'] })
  const treatmentEffectType = useField(form, { path: ['treatmentEffectType'] })
  const treatmentEffect = useField(form, { path: ['treatmentEffect'] })
  const meanOutcome = useField(form, { path: ['meanOutcome'] })
  const sd = useField(form, { path: ['sd'] })
  const meanDiff = useField(form, { path: ['meanDiff'] })
  const N = useField(form, { path: ['N'] })
  const m0 = useField(form, { path: ['m0'] })
  const m = useField(form, { path: ['m'] })
  const R = useField(form, { path: ['R'] })
  const rules = useField(form, { path: ['decisionRules'] })

  const snapshot: DesignSnapshot = {
    outcomeType: outcomeType.input,
    probability: probability.input,
    treatmentEffectType: treatmentEffectType.input,
    treatmentEffect: treatmentEffect.input,
    meanOutcome: meanOutcome.input,
    sd: sd.input,
    meanDiff: meanDiff.input,
    N: N.input,
    m0: m0.input,
    m: m.input,
    R: R.input,
    decisionRules: rules.input ?? []
  }

  const ruleSummaries = decisionRuleSummaries(snapshot)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-semibold">Review simulation design</h2>
      </div>

      <div className="space-y-2 text-sm text-muted-foreground">
        <p>
          The Bayesian adaptive trial simulation process can be lengthy due to the number of interim
          analyses in each simulated trial. Simulations are run under two scenarios, assuming (1) a
          null treatment effect and (2) a target treatment effect. As each interim analysis takes
          around 5 seconds, running 1,000 simulations for 5 planned interim analyses for the null
          and target scenarios could take up to 14 hours. This simulation time is split over the
          number of cores, specified under Simulation settings. We recommend lowering the number of
          simulated trials to start and increasing the number when finalizing your design.
        </p>
        <p>
          Feel free to click away while you&apos;re running a design - a desktop notification will
          alert you when your results are ready.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Outcome parameters</CardTitle>
        </CardHeader>
        <CardContent className="text-sm">
          <ReviewList
            items={fieldsFor(outcomeType.input, 'outcome').map((field): ReviewItem => [
              field.label,
              field.value(snapshot)
            ])}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Sample size</CardTitle>
        </CardHeader>
        <CardContent className="text-sm">
          <ReviewList
            items={fieldsFor(outcomeType.input, 'sampleSize').map((field): ReviewItem => [
              field.label,
              field.value(snapshot)
            ])}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Decision rules</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {ruleSummaries.map((rule) => (
            <div key={rule.type} className="rounded-md bg-muted p-3 text-sm">
              <div className="font-medium">{rule.title}</div>
              <div className="font-mono">{rule.formula}</div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Last, by Run: the two settings that decide how long a run takes,
          and the only ones still edited on this step */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
            Simulation settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <NumericField
            form={form}
            path={['R']}
            label={FIELD_LABELS.R}
            min={1}
            step={1}
            className="max-w-md"
          />
          <CoreUsageField form={form} />
        </CardContent>
      </Card>
    </div>
  )
}
