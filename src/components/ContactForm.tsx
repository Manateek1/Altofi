import { useState, type FormEvent } from 'react'
import { focusFirstInvalidField, hasValidEmail } from '../lib/form-validation'
import { Button } from './Button'

type ContactFields = {
  name: string
  email: string
  topic: string
  message: string
}

type ContactErrors = Partial<Record<keyof ContactFields, string>>

const initialFields: ContactFields = {
  name: '',
  email: '',
  topic: '',
  message: '',
}

function validate(fields: ContactFields, form: HTMLFormElement) {
  const errors: ContactErrors = {}

  if (!fields.name.trim()) errors.name = 'Name is required.'
  if (!hasValidEmail(form)) errors.email = 'Enter a valid email address.'
  if (!fields.topic) errors.topic = 'Choose a topic.'
  if (!fields.message.trim()) errors.message = 'Message is required.'

  return errors
}

export function ContactForm() {
  const [prepared, setPrepared] = useState(false)
  const [fields, setFields] = useState<ContactFields>(initialFields)
  const [errors, setErrors] = useState<ContactErrors>({})

  const updateField = (field: keyof ContactFields, value: string) => {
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

    setPrepared(true)
  }

  if (prepared) {
    const topicLabel = fields.topic.charAt(0).toUpperCase() + fields.topic.slice(1)
    return (
      <div className="success-state">
        <h3>Message prepared locally.</h3>
        <p>Your draft is ready to copy. This form does not send email.</p>
        <label className="label" htmlFor="contact-draft">Prepared message</label>
        <textarea
          id="contact-draft"
          className="textarea"
          rows={7}
          autoFocus
          readOnly
          value={`Name: ${fields.name}\nEmail: ${fields.email}\nTopic: ${topicLabel}\n\n${fields.message}`}
        />
        <Button variant="secondary" onClick={() => setPrepared(false)}>Edit message</Button>
      </div>
    )
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="form__grid">
        <div className="field">
          <label className="label" htmlFor="contact-name">Name</label>
          <input
            id="contact-name"
            required
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            className="input"
            autoComplete="name"
            value={fields.name}
            onChange={(event) => updateField('name', event.target.value)}
          />
          {errors.name ? <span id="contact-name-error" className="field-error">{errors.name}</span> : null}
        </div>
        <div className="field">
          <label className="label" htmlFor="contact-email">Email</label>
          <input
            id="contact-email"
            required
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            className="input"
            type="email"
            name="email"
            pattern=".+@.+[.].+"
            autoComplete="email"
            value={fields.email}
            onChange={(event) => updateField('email', event.target.value)}
          />
          {errors.email ? <span id="contact-email-error" className="field-error">{errors.email}</span> : null}
        </div>
        <div className="field field--full">
          <label className="label" htmlFor="contact-topic">Topic</label>
          <select
            id="contact-topic"
            required
            aria-invalid={errors.topic ? true : undefined}
            aria-describedby={errors.topic ? 'contact-topic-error' : undefined}
            className="select"
            value={fields.topic}
            onChange={(event) => updateField('topic', event.target.value)}
          >
            <option value="">Select a topic</option>
            <option value="general">General</option>
            <option value="support">Support</option>
            <option value="business">Business</option>
            <option value="press">Press</option>
            <option value="security">Security</option>
          </select>
          {errors.topic ? <span id="contact-topic-error" className="field-error">{errors.topic}</span> : null}
        </div>
        <div className="field field--full">
          <label className="label" htmlFor="contact-message">Message (do not include sensitive information)</label>
          <textarea
            id="contact-message"
            required
            aria-invalid={errors.message ? true : undefined}
            aria-describedby={errors.message ? 'contact-message-error' : undefined}
            className="textarea"
            value={fields.message}
            onChange={(event) => updateField('message', event.target.value)}
          />
          {errors.message ? <span id="contact-message-error" className="field-error">{errors.message}</span> : null}
        </div>
      </div>
      <Button type="submit" fullWidth>Prepare Message</Button>
      <p className="fine-print">This frontend-only contact form does not transmit messages.</p>
    </form>
  )
}
