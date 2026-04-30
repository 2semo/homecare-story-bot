import type { ChangeEvent } from 'react'

interface InputFieldProps {
  label: string
  value: string
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  error?: string
  placeholder?: string
  maxLength?: number
  required?: boolean
  multiline?: boolean
  rows?: number
  id?: string
}

export default function InputField({
  label,
  value,
  onChange,
  error,
  placeholder,
  maxLength,
  required = false,
  multiline = false,
  rows = 4,
  id,
}: InputFieldProps) {
  const inputId = id ?? label.replace(/\s+/g, '-').toLowerCase()

  const baseInputClasses =
    'w-full rounded-lg border bg-gray-50 px-4 py-3 text-base text-gray-900 placeholder-gray-400 transition-colors focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1'

  const stateClasses = error
    ? 'border-red-400 focus-visible:ring-red-400'
    : 'border-gray-300 focus-visible:ring-blue-500'

  const sharedProps = {
    id: inputId,
    name: inputId,
    value,
    onChange,
    placeholder,
    maxLength,
    required,
    'aria-required': required,
    'aria-invalid': !!error,
    'aria-describedby': error ? `${inputId}-error` : undefined,
    className: `${baseInputClasses} ${stateClasses}`,
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="text-sm font-medium text-gray-700">
        {label}
        {required && <span className="ml-1 text-red-500" aria-hidden="true">*</span>}
      </label>

      {multiline ? (
        <textarea rows={rows} {...sharedProps} />
      ) : (
        <input type="text" {...sharedProps} />
      )}

      <div className="flex items-center justify-between min-h-[1.25rem]">
        {error ? (
          <p id={`${inputId}-error`} className="text-sm text-red-600" role="alert">
            {error}
          </p>
        ) : (
          <span />
        )}
        {maxLength !== undefined && (
          <span className="ml-auto text-xs text-gray-400 tabular-nums">
            {value.length}/{maxLength}
          </span>
        )}
      </div>
    </div>
  )
}
