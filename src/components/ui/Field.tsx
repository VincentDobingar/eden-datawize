import { forwardRef, useId, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

const controlClasses =
  'w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm text-navy-950 placeholder:text-ink-soft/70 transition-colors focus:border-data-blue focus:outline-none focus:ring-2 focus:ring-data-blue/20 disabled:bg-surface disabled:text-ink-soft aria-[invalid=true]:border-danger'

interface FieldWrapperProps {
  label?: string
  error?: string
  hint?: string
  required?: boolean
  id: string
  children: React.ReactNode
}

function FieldWrapper({ label, error, hint, required, id, children }: FieldWrapperProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-navy-950">
          {label}
          {required && <span className="ml-0.5 text-danger">*</span>}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-ink-soft">{hint}</p>}
      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string
  error?: string
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, hint, required, id, className, ...rest },
  ref,
) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FieldWrapper label={label} error={error} hint={hint} required={required} id={fieldId}>
      <input
        ref={ref}
        id={fieldId}
        aria-invalid={!!error}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        required={required}
        className={cn(controlClasses, className)}
        {...rest}
      />
    </FieldWrapper>
  )
})

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string
  error?: string
  hint?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, hint, required, id, className, rows = 4, ...rest },
  ref,
) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FieldWrapper label={label} error={error} hint={hint} required={required} id={fieldId}>
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        aria-invalid={!!error}
        required={required}
        className={cn(controlClasses, 'resize-y', className)}
        {...rest}
      />
    </FieldWrapper>
  )
})

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string
  error?: string
  hint?: string
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, error, hint, required, id, className, placeholder, children, ...rest },
  ref,
) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FieldWrapper label={label} error={error} hint={hint} required={required} id={fieldId}>
      <select
        ref={ref}
        id={fieldId}
        aria-invalid={!!error}
        required={required}
        {...(rest.value === undefined ? { defaultValue: '' } : {})}
        className={cn(controlClasses, 'appearance-none bg-[url(\'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="%235E6B7A"><path d="M5.5 7.5l4.5 4.5 4.5-4.5" stroke="%235E6B7A" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>\')] bg-[right_0.75rem_center] bg-no-repeat pr-9', className)}
        {...rest}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {children}
      </select>
    </FieldWrapper>
  )
})

type CheckboxProps = InputHTMLAttributes<HTMLInputElement> & {
  label: React.ReactNode
  error?: string
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, error, id, className, ...rest },
  ref,
) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={fieldId} className="flex cursor-pointer items-start gap-2.5 text-sm text-ink">
        <input
          ref={ref}
          type="checkbox"
          id={fieldId}
          aria-invalid={!!error}
          className={cn(
            'mt-0.5 h-4 w-4 shrink-0 rounded border-line text-data-blue focus:ring-2 focus:ring-data-blue/30',
            className,
          )}
          {...rest}
        />
        <span>{label}</span>
      </label>
      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  )
})
