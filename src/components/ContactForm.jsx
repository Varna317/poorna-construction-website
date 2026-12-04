import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { companyData } from '../data/companyData';

export default function ContactForm() {
  const [searchParams] = useSearchParams();
  const prefillService = searchParams.get('service') || '';

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    serviceRequired: prefillService || '',
    projectLocation: '',
    message: ''
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (prefillService) {
      setFormData((prev) => ({ ...prev, serviceRequired: prefillService }));
    }
  }, [prefillService]);

  const validate = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Please enter your full name.';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Please enter your phone number.';
    } else if (!/^[0-9+\s-]{8,15}$/.test(formData.phone.trim())) {
      newErrors.phone = 'Please enter a valid phone number (at least 8-10 digits).';
    }

    if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.serviceRequired) {
      newErrors.serviceRequired = 'Please select a required service category.';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Please provide details about your project or enquiry.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!validate()) return;

    setSubmitError('');

    const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;
    if (!accessKey || !accessKey.trim()) {
      setSubmitError('Direct email delivery is not configured yet.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        access_key: accessKey.trim(),
        subject: `New Project Quote Request: ${formData.serviceRequired} - ${formData.fullName}`,
        from_name: 'Poorna Associates Website',
        name: formData.fullName.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim() || 'Not provided',
        service: formData.serviceRequired,
        location: formData.projectLocation.trim() || 'Not provided',
        message: formData.message.trim(),
        ...(formData.email.trim() ? { replyto: formData.email.trim() } : {})
      };

      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setIsSubmitted(true);
      } else {
        setSubmitError(
          result.message || 'Unable to send your enquiry right now. Please try again.'
        );
      }
    } catch {
      setSubmitError(
        'Network error while sending your enquiry. Please check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      fullName: '',
      phone: '',
      email: '',
      serviceRequired: '',
      projectLocation: '',
      message: ''
    });
    setErrors({});
    setSubmitError('');
    setIsSubmitted(false);
  };

  return (
    <div className="poorna-card p-4 p-md-5 bg-white shadow-sm border" id="quote">
      {isSubmitted ? (
        <div className="text-center py-4">
          <div className="mx-auto mb-3 p-3 rounded-circle bg-success-subtle text-success d-inline-flex">
            <CheckCircle2 size={48} />
          </div>
          <h3 className="h4 fw-bold text-primary mb-2">
            Enquiry Prepared Successfully
          </h3>
          <p className="text-muted mb-4 mx-auto" style={{ maxWidth: '520px' }}>
            Thank you, <strong>{formData.fullName}</strong>. Your <strong>{formData.serviceRequired}</strong> project enquiry has been sent to{' '}
            <a href={`mailto:${companyData.email}`} className="text-danger fw-semibold text-decoration-none">
              {companyData.email}
            </a>
            . Our engineering team will review your requirements and get back to you.
          </p>

          <div className="pt-3 border-top border-light-subtle">
            <button
              type="button"
              onClick={handleReset}
              className="btn btn-sm btn-link text-muted d-inline-flex align-items-center gap-1 text-decoration-none"
            >
              <RefreshCw size={14} />
              <span>Submit Another Enquiry</span>
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-4">
            <h3 className="h4 fw-bold text-primary mb-1">
              Request a Project Quote
            </h3>
            <p className="small text-muted mb-0">
              Fill in your project requirements and our engineering team will evaluate your scope.
            </p>
          </div>

          <div className="row g-3">
            {/* Full Name */}
            <div className="col-md-6">
              <label htmlFor="fullName" className="form-label small fw-semibold text-dark">
                Full Name <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
                id="fullName"
                name="fullName"
                placeholder="e.g. R. Sundaram"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
              {errors.fullName && (
                <div className="invalid-feedback d-flex align-items-center gap-1">
                  <AlertCircle size={14} />
                  <span>{errors.fullName}</span>
                </div>
              )}
            </div>

            {/* Phone Number */}
            <div className="col-md-6">
              <label htmlFor="phone" className="form-label small fw-semibold text-dark">
                Phone Number <span className="text-danger">*</span>
              </label>
              <input
                type="tel"
                className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
                id="phone"
                name="phone"
                placeholder="Enter your phone number"
                value={formData.phone}
                onChange={handleChange}
                required
              />
              {errors.phone && (
                <div className="invalid-feedback d-flex align-items-center gap-1">
                  <AlertCircle size={14} />
                  <span>{errors.phone}</span>
                </div>
              )}
            </div>

            {/* Email Address */}
            <div className="col-md-6">
              <label htmlFor="email" className="form-label small fw-semibold text-dark">
                Email Address <span className="text-muted fw-normal">(Optional)</span>
              </label>
              <input
                type="email"
                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                id="email"
                name="email"
                placeholder="e.g. name@domain.com"
                value={formData.email}
                onChange={handleChange}
              />
              {errors.email && (
                <div className="invalid-feedback d-flex align-items-center gap-1">
                  <AlertCircle size={14} />
                  <span>{errors.email}</span>
                </div>
              )}
            </div>

            {/* Service Required */}
            <div className="col-md-6">
              <label htmlFor="serviceRequired" className="form-label small fw-semibold text-dark">
                Service Required <span className="text-danger">*</span>
              </label>
              <select
                className={`form-select ${errors.serviceRequired ? 'is-invalid' : ''}`}
                id="serviceRequired"
                name="serviceRequired"
                value={formData.serviceRequired}
                onChange={handleChange}
                required
              >
                <option value="">-- Select Required Service --</option>
                <option value="Construction & Civil Works">Construction & Civil Works</option>
                <option value="Solar Energy Solutions">Solar Energy Solutions</option>
                <option value="Solar-Ready Construction">Solar-Ready Construction</option>
                <option value="Project Management & Consulting">Project Management & Consulting</option>
                <option value="Renovation & Retrofitting">Renovation & Retrofitting</option>
                <option value="Site Development & Landscaping">Site Development & Landscaping</option>
                <option value="Other">Other Civil / Solar Enquiry</option>
              </select>
              {errors.serviceRequired && (
                <div className="invalid-feedback d-flex align-items-center gap-1">
                  <AlertCircle size={14} />
                  <span>{errors.serviceRequired}</span>
                </div>
              )}
            </div>

            {/* Project Location */}
            <div className="col-12">
              <label htmlFor="projectLocation" className="form-label small fw-semibold text-dark">
                Project Location / City <span className="text-muted fw-normal">(Optional)</span>
              </label>
              <input
                type="text"
                className="form-control"
                id="projectLocation"
                name="projectLocation"
                placeholder="e.g. Tiruchengode / Namakkal / Salem / Harur"
                value={formData.projectLocation}
                onChange={handleChange}
              />
            </div>

            {/* Message */}
            <div className="col-12">
              <label htmlFor="message" className="form-label small fw-semibold text-dark">
                Project Details / Message <span className="text-danger">*</span>
              </label>
              <textarea
                className={`form-control ${errors.message ? 'is-invalid' : ''}`}
                id="message"
                name="message"
                rows="4"
                placeholder="Please describe your plot size, building requirements, or solar capacity needed..."
                value={formData.message}
                onChange={handleChange}
                required
              ></textarea>
              {errors.message && (
                <div className="invalid-feedback d-flex align-items-center gap-1">
                  <AlertCircle size={14} />
                  <span>{errors.message}</span>
                </div>
              )}
            </div>

            {/* Submit Error Alert */}
            {submitError && (
              <div className="col-12">
                <div className="alert alert-danger d-flex align-items-start gap-2 mb-0 small" role="alert">
                  <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                  <div>
                    <span>{submitError} You can also email us directly at </span>
                    <a
                      href={`mailto:${companyData.email}`}
                      className="alert-link text-decoration-underline"
                    >
                      {companyData.email}
                    </a>
                    <span>.</span>
                  </div>
                </div>
              </div>
            )}

            {/* Submit Button */}
            <div className="col-12 mt-4">
              <button
                type="submit"
                className="btn btn-poorna-red w-100 py-3"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <span>Sending Enquiry...</span>
                ) : (
                  <>
                    <span>Request a Quote</span>
                    <Send size={16} />
                  </>
                )}
              </button>
              <div className="d-flex justify-content-center align-items-center gap-2 mt-2 text-muted small">
                <span>Direct Email:</span>
                <a href={`mailto:${companyData.email}`} className="text-danger fw-bold text-decoration-none">
                  {companyData.email}
                </a>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
