import { useState } from 'react';
import SEO from '../components/SEO';
import Section from '../components/Section';
import Button from '../components/Button';
import './Contact.css';

/**
 * Contact page — form and contact information
 *
 * TODO: Connect form submission to backend API / email service
 * TODO: Add reCAPTCHA or honeypot for spam prevention
 * TODO: Add form analytics tracking
 */
export default function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const contactChannels = [
    {
      icon: '📧',
      title: 'General Inquiries',
      email: 'hello@altofi.com',
      description: 'Questions about AltoFi',
    },
    {
      icon: '🛟',
      title: 'Support',
      email: 'support@altofi.com',
      description: 'Help with your account',
    },
    {
      icon: '🤝',
      title: 'Business & Partnerships',
      email: 'partnerships@altofi.com',
      description: 'Partnership opportunities',
    },
    {
      icon: '🔒',
      title: 'Security',
      email: 'security@altofi.com',
      description: 'Report vulnerabilities',
    },
    {
      icon: '📰',
      title: 'Press',
      email: 'press@altofi.com',
      description: 'Media and press inquiries',
    },
  ];

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required';
    }
    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error on change
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      // TODO: Send form data to backend API
      console.log('Contact form submitted:', formData);
      setSubmitted(true);
    }
  };

  return (
    <div className="page page-contact">
      <SEO
        title="AltoFi | Contact Us"
        description="Get in touch with the AltoFi team. Contact us for general inquiries, support, partnerships, security reports, or press."
      />

      {/* Page Header */}
      <div className="page-header">
        <div className="container">
          <span className="badge" style={{ marginBottom: 'var(--space-4)', display: 'inline-block' }}>
            💬 Get in Touch
          </span>
          <h1>Contact Us</h1>
          <p className="section-subtitle">
            Have a question, suggestion, or just want to say hello? We'd love to hear from you.
          </p>
        </div>
      </div>

      {/* Contact Form + Info */}
      <Section>
        <div className="contact-layout">
          {/* Form */}
          <div>
            <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginBottom: 'var(--space-6)' }}>
              Send Us a Message
            </h2>
            {submitted ? (
              <div className="card contact-success">
                <div className="contact-success-icon" aria-hidden="true">✅</div>
                <h3 style={{ marginBottom: 'var(--space-2)' }}>Message Sent!</h3>
                <p className="card-description">
                  Thank you for reaching out. We'll get back to you as soon as possible.
                </p>
                <Button
                  variant="outline"
                  onClick={() => { setSubmitted(false); setFormData({ name: '', email: '', subject: '', message: '' }); }}
                  style={{ marginTop: 'var(--space-4)' }}
                >
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="contact-form" noValidate>
                <div className="contact-form-row">
                  <div className="form-group">
                    <label htmlFor="contact-name" className="form-label">Name</label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      className="form-input"
                      placeholder="Your name"
                      value={formData.name}
                      onChange={handleChange}
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? 'name-error' : undefined}
                      required
                    />
                    {errors.name && <span id="name-error" className="form-error" role="alert">{errors.name}</span>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="contact-email" className="form-label">Email</label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      className="form-input"
                      placeholder="you@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? 'email-error' : undefined}
                      required
                    />
                    {errors.email && <span id="email-error" className="form-error" role="alert">{errors.email}</span>}
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="contact-subject" className="form-label">Subject</label>
                  <select
                    id="contact-subject"
                    name="subject"
                    className="form-select"
                    value={formData.subject}
                    onChange={handleChange}
                    aria-invalid={!!errors.subject}
                    aria-describedby={errors.subject ? 'subject-error' : undefined}
                    required
                  >
                    <option value="">Select a subject</option>
                    <option value="general">General Inquiry</option>
                    <option value="support">Support Request</option>
                    <option value="partnership">Partnership Opportunity</option>
                    <option value="security">Security Report</option>
                    <option value="press">Press Inquiry</option>
                    <option value="feedback">Feedback</option>
                    <option value="other">Other</option>
                  </select>
                  {errors.subject && <span id="subject-error" className="form-error" role="alert">{errors.subject}</span>}
                </div>
                <div className="form-group">
                  <label htmlFor="contact-message" className="form-label">Message</label>
                  <textarea
                    id="contact-message"
                    name="message"
                    className="form-input form-textarea"
                    placeholder="Tell us how we can help..."
                    value={formData.message}
                    onChange={handleChange}
                    rows={5}
                    aria-invalid={!!errors.message}
                    aria-describedby={errors.message ? 'message-error' : undefined}
                    required
                  />
                  {errors.message && <span id="message-error" className="form-error" role="alert">{errors.message}</span>}
                </div>
                <Button type="submit" variant="primary" size="lg">
                  Send Message
                </Button>
              </form>
            )}
          </div>

          {/* Contact Info Cards */}
          <div>
            <h2 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginBottom: 'var(--space-6)' }}>
              Other Ways to Reach Us
            </h2>
            <div className="contact-info-grid">
              {contactChannels.map((channel, index) => (
                <div key={index} className="contact-info-card">
                  <div className="contact-info-icon" aria-hidden="true">
                    {channel.icon}
                  </div>
                  <div>
                    <h3>{channel.title}</h3>
                    <a href={`mailto:${channel.email}`}>{channel.email}</a>
                    <p>{channel.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>
    </div>
  );
}
