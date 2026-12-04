import { useState, type FormEvent } from 'react'
import { focusFirstInvalidField, hasValidEmail } from '../lib/form-validation'
import { Button } from './Button'

type WaitlistFields = {
  firstName: string
  lastName: string
  email: string
  interest: string
  company: string
  message: string
}

type Errors = Partial<Record<keyof WaitlistFields, string>>

const initialFields: WaitlistFields = {
  firstName: '',
  lastName: '',
  email: '',
  interest: '',
  company: '',
  message: '',
}

const storageKey = 'altofi.waitlist'

function readStoredEntries(): unknown[] | null {
  const existing = window.localStorage.getItem(storageKey)
  if (existing === null) return []

  try {
    const parsed: unknown = JSON.parse(existing)
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

function createEntryId() {
  if (typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  return `entry-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

function validate(fields: WaitlistFields, form: HTMLFormElement) {
  const errors: Errors = {}

  if (!fields.firstName.trim()) errors.firstName = 'First name is required.'
  if (!fields.lastName.trim()) errors.lastName = 'Last name is required.'
  if (!hasValidEmail(form)) errors.email = 'Enter a valid email address.'
  if (!fields.interest) errors.interest = 'Choose an interest area.'

  return errors
}

export function WaitlistForm() {
  const [fields, setFields] = useState<WaitlistFields>(initialFields)
  const [errors, setErrors] = useState<Errors>({})
  const [receipt, setReceipt] = useState<{ id: string } | 'removed' | null>(null)
  const [storageError, setStorageError] = useState('')

  const updateField = (field: keyof WaitlistFields, value: string) => {
    setFields((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const validationErrors = validate(fields, event.currentTarget)

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      focusFirstInvalidField(event.currentTarget)
      return
    }

    try {
      const entries = readStoredEntries()
      if (entries === null) {
        setStorageError('Previously saved entries could not be read. Your stored data was preserved. Restore the saved list or try another browser.')
        return
      }
      const id = createEntryId()
      entries.push({ id, createdAt: new Date().toISOString(), fields })
      window.localStorage.setItem(storageKey, JSON.stringify(entries))
      setReceipt({ id })
    } catch {
      setStorageError('This browser could not save your entry. Check available storage or browser settings and try again.')
      return
    }

    setStorageError('')
    setFields(initialFields)
  }

  const removeEntry = (id: string) => {
    try {
      const entries = readStoredEntries()
      if (entries === null) {
        setStorageError('Previously saved entries could not be read. Your stored data was preserved.')
        return
      }
      const index = entries.findIndex((entry) => (
        typeof entry === 'object' && entry !== null && 'id' in entry && entry.id === id
      ))
      if (index !== -1) {
        entries.splice(index, 1)
        if (entries.length) {
          window.localStorage.setItem(storageKey, JSON.stringify(entries))
        } else {
          window.localStorage.removeItem(storageKey)
        }
      }
    } catch {
      setStorageError('This browser could not remove your entry. Check your browser settings and try again.')
      return
    }
    setStorageError('')
    setReceipt('removed')
  }

  if (receipt) {
    return (
      <div className="success-state">
        <div role="status">
          <h3>{receipt === 'removed' ? 'Entry removed from this browser.' : 'Waitlist entry saved.'}</h3>
          {receipt !== 'removed' && <p>Your entry is stored in this browser only.</p>}
        </div>
        {storageError && <p className="field-error" role="alert">{storageError}</p>}
        {receipt !== 'removed' && (
          <Button variant="secondary" onClick={() => removeEntry(receipt.id)}>Remove my entry</Button>
        )}
        <Button variant="secondary" onClick={() => {
          setStorageError('')
          setReceipt(null)
        }}>
          Add another person
        </Button>
      </div>
    )
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="form__grid">
        <div className="field">
          <label className="label" htmlFor="waitlist-first-name">First name</label>
          <input
            id="waitlist-first-name"
            required
            aria-invalid={errors.firstName ? true : undefined}
            aria-describedby={errors.firstName ? 'waitlist-first-name-error' : undefined}
            className="input"
            autoComplete="given-name"
            value={fields.firstName}
            onChange={(event) => updateField('firstName', event.target.value)}
          />
          {errors.firstName ? <span id="waitlist-first-name-error" className="field-error">{errors.firstName}</span> : null}
        </div>
        <div className="field">
          <label className="label" htmlFor="waitlist-last-name">Last name</label>
          <input
            id="waitlist-last-name"
            required
            aria-invalid={errors.lastName ? true : undefined}
            aria-describedby={errors.lastName ? 'waitlist-last-name-error' : undefined}
            className="input"
            autoComplete="family-name"
            value={fields.lastName}
            onChange={(event) => updateField('lastName', event.target.value)}
          />
          {errors.lastName ? <span id="waitlist-last-name-error" className="field-error">{errors.lastName}</span> : null}
        </div>
        <div className="field">
          <label className="label" htmlFor="waitlist-email">Email</label>
          <input
            id="waitlist-email"
            required
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'waitlist-email-error' : undefined}
            className="input"
            type="email"
            name="email"
            pattern=".+@.+[.].+"
            autoComplete="email"
            value={fields.email}
            onChange={(event) => updateField('email', event.target.value)}
          />
          {errors.email ? <span id="waitlist-email-error" className="field-error">{errors.email}</span> : null}
        </div>
        <div className="field">
          <label className="label" htmlFor="waitlist-interest">Interest</label>
          <select
            id="waitlist-interest"
            required
            aria-invalid={errors.interest ? true : undefined}
            aria-describedby={errors.interest ? 'waitlist-interest-error' : undefined}
            className="select"
            value={fields.interest}
            onChange={(event) => updateField('interest', event.target.value)}
          >
            <option value="">Select one</option>
            <option value="personal">Personal preview</option>
            <option value="business">Business preview</option>
            <option value="security">Security practices</option>
            <option value="developer">Future API concepts</option>
          </select>
          {errors.interest ? <span id="waitlist-interest-error" className="field-error">{errors.interest}</span> : null}
        </div>
        <div className="field field--full">
          <label className="label" htmlFor="waitlist-company">Company (optional)</label>
          <input
            id="waitlist-company"
            className="input"
            autoComplete="organization"
            value={fields.company}
            onChange={(event) => updateField('company', event.target.value)}
          />
        </div>
        <div className="field field--full">
          <label className="label" htmlFor="waitlist-message">
            Message (optional, do not include sensitive information)
          </label>
          <textarea
            id="waitlist-message"
            className="textarea"
            value={fields.message}
            onChange={(event) => updateField('message', event.target.value)}
          />
        </div>
      </div>
      {storageError && <p className="field-error" role="alert">{storageError}</p>}
      <Button type="submit" fullWidth>Join the Waitlist</Button>
      <p className="fine-print">
        This form does not send data externally. Production launch requires backend, database, email,
        consent, privacy, analytics, monitoring, and compliance-review TODOs.
      </p>
    </form>
  )
}
