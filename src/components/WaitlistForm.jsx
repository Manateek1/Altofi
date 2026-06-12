import { useState } from 'react';
import './WaitlistForm.css';

/**
 * WaitlistForm component for collecting early access signups
 * 
 * TODO: Connect to backend API for form submission (POST /api/waitlist)
 * TODO: Integrate with email service (SendGrid, Postmark, etc.)
 * TODO: Add reCAPTCHA or similar anti-spam protection
 * TODO: Store submissions in database (PostgreSQL, Firestore, etc.)
 * TODO: Add email confirmation/double opt-in flow
 */
export default function WaitlistForm({ compact = false }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    accountType: '',
    companyName: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.accountType) newErrors.accountType = 'Please select an account type';
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error on change
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);

    // TODO: Replace with actual API call
    // Example:
    // const response = await fetch('/api/waitlist', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(formData),
    // });
    // if (!response.ok) throw new Error('Submission failed');

    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    setSubmitted(true);
    setSubmitting(false);

    // Log to console for development
    console.log('Waitlist submission:', formData);
  };

  if (submitted) {
    return (
      <div className="waitlist-success" role="status" aria-live="polite">
        <div className="waitlist-success-icon" aria-hidden="true">✓</div>
        <h3>You&apos;re on the list!</h3>
        <p>Thanks for your interest in AltoFi. We&apos;ll be in touch soon with updates on our launch.</p>
      </div>
    );
  }

  return (
    <form
      className={`waitlist-form ${compact ? 'waitlist-form-compact' : ''}`}
      onSubmit={handleSubmit}
      noValidate
      aria-label="Join the AltoFi waitlist"
    >
      <div className="waitlist-form-grid">
        <div className="form-group">
          <label htmlFor="waitlist-firstName" className="form-label">
            First Name <span aria-hidden="true">*</span>
          </label>
          <input
            id="waitlist-firstName"
            name="firstName"
            type="text"
            className={`form-input ${errors.firstName ? 'form-input-error' : ''}`}
            placeholder="Jane"
            value={formData.firstName}
            onChange={handleChange}
            required
            autoComplete="given-name"
            aria-required="true"
            aria-invalid={!!errors.firstName}
            aria-describedby={errors.firstName ? 'firstName-error' : undefined}
          />
          {errors.firstName && <span className="form-error" id="firstName-error" role="alert">{errors.firstName}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="waitlist-lastName" className="form-label">
            Last Name <span aria-hidden="true">*</span>
          </label>
          <input
            id="waitlist-lastName"
            name="lastName"
            type="text"
            className={`form-input ${errors.lastName ? 'form-input-error' : ''}`}
            placeholder="Doe"
            value={formData.lastName}
            onChange={handleChange}
            required
            autoComplete="family-name"
            aria-required="true"
            aria-invalid={!!errors.lastName}
            aria-describedby={errors.lastName ? 'lastName-error' : undefined}
          />
          {errors.lastName && <span className="form-error" id="lastName-error" role="alert">{errors.lastName}</span>}
        </div>
      </div>

      <div className="form-group">
        <label htmlFor="waitlist-email" className="form-label">
          Email <span aria-hidden="true">*</span>
        </label>
        <input
          id="waitlist-email"
          name="email"
          type="email"
          className={`form-input ${errors.email ? 'form-input-error' : ''}`}
          placeholder="jane@example.com"
          value={formData.email}
          onChange={handleChange}
          required
          autoComplete="email"
          aria-required="true"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? 'email-error' : undefined}
        />
        {errors.email && <span className="form-error" id="email-error" role="alert">{errors.email}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="waitlist-accountType" className="form-label">
          Account Interest <span aria-hidden="true">*</span>
        </label>
        <select
          id="waitlist-accountType"
          name="accountType"
          className={`form-select ${errors.accountType ? 'form-input-error' : ''}`}
          value={formData.accountType}
          onChange={handleChange}
          required
          aria-required="true"
          aria-invalid={!!errors.accountType}
          aria-describedby={errors.accountType ? 'accountType-error' : undefined}
        >
          <option value="">Select account type</option>
          <option value="personal">Personal Banking</option>
          <option value="business">Business Banking</option>
          <option value="both">Both Personal & Business</option>
        </select>
        {errors.accountType && <span className="form-error" id="accountType-error" role="alert">{errors.accountType}</span>}
      </div>

      {!compact && (
        <>
          <div className="form-group">
            <label htmlFor="waitlist-companyName" className="form-label">
              Company Name <span className="form-hint">(optional)</span>
            </label>
            <input
              id="waitlist-companyName"
              name="companyName"
              type="text"
              className="form-input"
              placeholder="Acme Inc."
              value={formData.companyName}
              onChange={handleChange}
              autoComplete="organization"
            />
          </div>

          <div className="form-group">
            <label htmlFor="waitlist-message" className="form-label">
              Message <span className="form-hint">(optional)</span>
            </label>
            <textarea
              id="waitlist-message"
              name="message"
              className="form-input form-textarea"
              placeholder="Tell us what you're most excited about..."
              value={formData.message}
              onChange={handleChange}
              rows={3}
            />
          </div>
        </>
      )}

      <button
        type="submit"
        className="btn btn-primary btn-lg w-full"
        disabled={submitting}
      >
        {submitting ? 'Joining...' : 'Join the Waitlist'}
      </button>

      <p className="waitlist-disclaimer">
        By joining, you agree to receive updates about AltoFi. We respect your privacy and will never spam you.
      </p>
    </form>
  );
}
