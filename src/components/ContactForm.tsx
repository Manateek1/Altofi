import { useState } from 'react'
import { Button } from './Button'

export function ContactForm() {
  const [sent, setSent] = useState(false)

  if (sent) {
    return (
      <div className="success-state" role="status">
        <h3>Message prepared locally.</h3>
        <p>No message was sent externally. Connect a reviewed backend and email provider before launch.</p>
      </div>
    )
  }

  return (
    <form className="form" onSubmit={(event) => {
      event.preventDefault()
      setSent(true)
    }}>
      <div className="form__grid">
        <div className="field">
          <label className="label" htmlFor="contact-name">Name</label>
          <input id="contact-name" className="input" autoComplete="name" required />
        </div>
        <div className="field">
          <label className="label" htmlFor="contact-email">Email</label>
          <input id="contact-email" className="input" type="email" autoComplete="email" required />
        </div>
        <div className="field field--full">
          <label className="label" htmlFor="contact-topic">Topic</label>
          <select id="contact-topic" className="select" required defaultValue="">
            <option value="">Select a topic</option>
            <option value="general">General</option>
            <option value="support">Support</option>
            <option value="business">Business</option>
            <option value="press">Press</option>
            <option value="security">Security</option>
          </select>
        </div>
        <div className="field field--full">
          <label className="label" htmlFor="contact-message">Message (do not include sensitive information)</label>
          <textarea id="contact-message" className="textarea" required />
        </div>
      </div>
      <Button type="submit" fullWidth>Prepare Message</Button>
      <p className="fine-print">This frontend-only contact form does not transmit messages.</p>
    </form>
  )
}
