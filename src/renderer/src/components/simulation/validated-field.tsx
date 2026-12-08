import { type ReactElement, type ReactNode, useId } from 'react'

import { Field, FieldError } from '@/components/ui/field'

import { shownErrors, useStepAttempted } from './step-errors'

type FieldState = { errors: [string, ...string[]] | null; isTouched: boolean }

// Given to the field's control, so a screen reader moving to it hears that
// it's invalid and why (the error below is its description)
export type ErrorProps = {
  'aria-invalid': true | undefined
  'aria-describedby': string | undefined
}

/**
 * A form field with its errors, shown once the field is touched or Next
 * has been tried on its step (see step-errors.ts). A component, so it can
 * read the step from context even inside formisch's render props.
 */
export function ValidatedField({
  field,
  className,
  children
}: {
  field: FieldState
  className?: string
  children: (errorProps: ErrorProps) => ReactNode
}): ReactElement {
  const errors = shownErrors(field.errors, field.isTouched, useStepAttempted())
  const errorId = useId()

  return (
    <Field data-invalid={errors !== null} className={className}>
      {children({
        'aria-invalid': errors ? true : undefined,
        'aria-describedby': errors ? errorId : undefined
      })}
      {errors && <FieldError id={errorId} errors={errors.map((message) => ({ message }))} />}
    </Field>
  )
}
