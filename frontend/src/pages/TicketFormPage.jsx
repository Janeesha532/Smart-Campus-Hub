import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  Loader2,
  Mail,
  MapPin,
  Send,
  Sparkles,
} from 'lucide-react';
import ticketService from '../services/ticketService';
import resourceService from '../services/resourceService';
import AttachmentUploader from '../components/tickets/AttachmentUploader';

/** Matches backend `TicketCategory` */
const CATEGORIES = [
  { value: '', label: 'Select a category' },
  { value: 'ELECTRICAL', label: 'Electrical' },
  { value: 'PLUMBING', label: 'Plumbing' },
  { value: 'IT_EQUIPMENT', label: 'IT equipment' },
  { value: 'FURNITURE', label: 'Furniture' },
  { value: 'CLEANLINESS', label: 'Cleanliness' },
  { value: 'OTHER', label: 'Other' },
];

/** Matches backend `TicketPriority` */
const PRIORITIES = [
  { value: '', label: 'Select priority' },
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'CRITICAL', label: 'Critical' },
];

const pageWrap = {
  minHeight: 'calc(100vh - 56px)',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
  background: 'linear-gradient(165deg, #f8fafc 0%, #eef2ff 42%, #faf5ff 100%)',
  padding: 'clamp(24px, 5vw, 48px) clamp(16px, 4vw, 32px) 56px',
};

const inner = { maxWidth: '720px', margin: '0 auto' };

const inputBase = {
  width: '100%',
  padding: '14px 16px',
  fontSize: '0.9375rem',
  borderRadius: '12px',
  border: '1px solid #e2e8f0',
  background: '#ffffff',
  color: '#0f172a',
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
};

const labelStyle = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  marginBottom: '8px',
  fontSize: '0.8125rem',
  fontWeight: 600,
  color: '#475569',
};

const sectionShell = {
  background: '#ffffff',
  borderRadius: '20px',
  border: '1px solid rgba(226, 232, 240, 0.95)',
  boxShadow: '0 4px 32px rgba(15, 23, 42, 0.06)',
  overflow: 'hidden',
  marginBottom: '22px',
};

const TicketFormPage = () => {
  const navigate = useNavigate();
  const [resources, setResources] = useState([]);
  const [loadingResources, setLoadingResources] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    category: '',
    priority: '',
    description: '',
    location: '',
    resourceId: '',
    preferredContactEmail: '',
    preferredContactPhone: '',
  });

  const [attachments, setAttachments] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    setLoadingResources(true);
    try {
      const data = await resourceService.getAllResources({ status: 'ACTIVE' }, 0, 100);
      setResources(data.content || []);
    } catch (err) {
      console.error('Failed to load resources:', err);
    } finally {
      setLoadingResources(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.length > 150) {
      newErrors.title = 'Max 150 characters';
    }

    if (!formData.category) {
      newErrors.category = 'Category is required';
    }

    if (!formData.priority) {
      newErrors.priority = 'Priority is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.length > 2000) {
      newErrors.description = 'Max 2000 characters';
    }

    if (formData.category !== 'OTHER' && !formData.location.trim()) {
      newErrors.location = 'Location is required';
    } else if (formData.location.trim() && formData.location.length > 200) {
      newErrors.location = 'Max 200 characters';
    }

    if (formData.preferredContactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.preferredContactEmail)) {
      newErrors.preferredContactEmail = 'Enter a valid email';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!validate()) return;

    setSubmitting(true);

    try {
      const ticketData = {
        title: formData.title.trim(),
        category: formData.category,
        description: formData.description.trim(),
        priority: formData.priority,
        location: formData.category === 'OTHER' ? 'N/A' : formData.location.trim(),
        resourceId: formData.category === 'OTHER' ? null : (formData.resourceId ? parseInt(formData.resourceId, 10) : null),
        preferredContactEmail: formData.preferredContactEmail.trim() || null,
        preferredContactPhone: formData.preferredContactPhone.trim() || null,
      };

      const createdTicket = await ticketService.createTicket(ticketData);

      if (attachments.length > 0) {
        for (let i = 0; i < attachments.length; i++) {
          const file = attachments[i];
          await ticketService.uploadAttachment(createdTicket.id, file, (progress) => {
            setUploadProgress((prev) => ({ ...prev, [i]: progress }));
          });
        }
      }

      setSuccessMessage('Ticket submitted successfully.');
      setTimeout(() => navigate(`/tickets/${createdTicket.id}`), 1500);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  const fieldBorder = (name) => (errors[name] ? '#f87171' : '#e2e8f0');

  const bindFocus = (name) => ({
    onFocus: (e) => {
      e.target.style.borderColor = '#818cf8';
      e.target.style.boxShadow = '0 0 0 3px rgba(129, 140, 248, 0.25)';
    },
    onBlur: (e) => {
      e.target.style.borderColor = fieldBorder(name);
      e.target.style.boxShadow = 'none';
    },
  });

  const SectionHeader = ({ icon: Icon, title, subtitle }) => (
    <div
      style={{
        padding: '20px 24px',
        background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        gap: '14px',
        alignItems: 'flex-start',
      }}
    >
      <div
        style={{
          width: '44px',
          height: '44px',
          borderRadius: '12px',
          background: 'linear-gradient(135deg, #eef2ff, #e0e7ff)',
          border: '1px solid #c7d2fe',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Icon size={22} color="#4f46e5" strokeWidth={2} />
      </div>
      <div>
        <h2 style={{ margin: '0 0 4px', fontSize: '1.125rem', fontWeight: 800, color: '#0f172a' }}>{title}</h2>
        {subtitle && <p style={{ margin: 0, fontSize: '0.875rem', color: '#64748b', lineHeight: 1.5 }}>{subtitle}</p>}
      </div>
    </div>
  );

  if (successMessage) {
    return (
      <div style={pageWrap}>
        <div style={{ ...inner, maxWidth: '520px' }}>
          <div
            style={{
              textAlign: 'center',
              padding: '48px 32px',
              background: '#ffffff',
              borderRadius: '20px',
              border: '1px solid #bbf7d0',
              boxShadow: '0 20px 50px -12px rgba(22, 163, 74, 0.2)',
            }}
          >
            <div
              style={{
                width: '72px',
                height: '72px',
                margin: '0 auto 20px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #dcfce7, #d1fae5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CheckCircle2 size={36} color="#16a34a" strokeWidth={2.25} />
            </div>
            <h2 style={{ margin: '0 0 10px', fontSize: '1.375rem', fontWeight: 800, color: '#14532d' }}>
              {successMessage}
            </h2>
            <p style={{ margin: 0, fontSize: '0.9375rem', color: '#166534' }}>Opening your ticket…</p>
            <Loader2
              size={28}
              color="#22c55e"
              style={{ marginTop: '24px', animation: 'spin 0.9s linear infinite' }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={pageWrap}>
      <div style={inner}>
        <header
          style={{
            position: 'relative',
            overflow: 'hidden',
            borderRadius: '20px',
            padding: 'clamp(22px, 4vw, 36px)',
            marginBottom: '24px',
            background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 50%, #6366f1 100%)',
            boxShadow: '0 20px 50px -12px rgba(79, 70, 229, 0.45)',
            border: '1px solid rgba(255,255,255,0.12)',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: 0.12,
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
              pointerEvents: 'none',
            }}
            aria-hidden
          />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <button
              type="button"
              onClick={() => navigate('/tickets/my')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '18px',
                padding: '8px 14px',
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: 'rgba(255,255,255,0.95)',
                background: 'rgba(255,255,255,0.12)',
                border: '1px solid rgba(255,255,255,0.25)',
                borderRadius: '10px',
                cursor: 'pointer',
              }}
            >
              <ArrowLeft size={16} />
              Back to my tickets
            </button>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 12px',
                marginBottom: '12px',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.9)',
                background: 'rgba(255,255,255,0.12)',
                borderRadius: '999px',
                border: '1px solid rgba(255,255,255,0.2)',
              }}
            >
              <Sparkles size={14} />
              Report incident
            </div>
            <h1
              style={{
                margin: '0 0 10px',
                fontSize: 'clamp(1.65rem, 4vw, 2.125rem)',
                fontWeight: 800,
                color: '#ffffff',
                letterSpacing: '-0.03em',
              }}
            >
              New support ticket
            </h1>
            <p
              style={{
                margin: 0,
                maxWidth: '480px',
                fontSize: '1rem',
                lineHeight: 1.55,
                color: 'rgba(255,255,255,0.88)',
              }}
            >
              Describe the issue, add photos if helpful, and we will route it to the right team.
            </p>
          </div>
        </header>

        {error && (
          <div
            style={{
              marginBottom: '22px',
              padding: '16px 18px',
              background: 'linear-gradient(135deg, #fef2f2 0%, #fff1f2 100%)',
              border: '1px solid #fecaca',
              borderRadius: '14px',
              display: 'flex',
              gap: '12px',
              alignItems: 'flex-start',
            }}
          >
            <AlertCircle size={22} color="#dc2626" style={{ flexShrink: 0, marginTop: '2px' }} />
            <p style={{ margin: 0, fontSize: '0.9375rem', color: '#991b1b', fontWeight: 500, lineHeight: 1.5 }}>
              {error}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={sectionShell}>
            <SectionHeader icon={FileText} title="What happened?" subtitle="A clear title and details help us respond faster." />
            <div style={{ padding: '24px' }}>
              <div style={{ marginBottom: '22px' }}>
                <label style={labelStyle}>
                  Title <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Short summary of the issue"
                  maxLength={150}
                  style={{ ...inputBase, borderColor: fieldBorder('title') }}
                  {...bindFocus('title')}
                />
                {errors.title && (
                  <p style={{ margin: '8px 0 0', fontSize: '0.8125rem', color: '#dc2626' }}>{errors.title}</p>
                )}
                <p style={{ margin: '6px 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>
                  {formData.title.length}/150
                </p>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '18px',
                  marginBottom: '22px',
                }}
              >
                <div>
                  <label style={labelStyle}>
                    Category <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    style={{ ...inputBase, borderColor: fieldBorder('category'), cursor: 'pointer' }}
                    {...bindFocus('category')}
                  >
                    {CATEGORIES.map((opt) => (
                      <option key={opt.value || 'empty'} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  {errors.category && (
                    <p style={{ margin: '8px 0 0', fontSize: '0.8125rem', color: '#dc2626' }}>{errors.category}</p>
                  )}
                </div>
                <div>
                  <label style={labelStyle}>
                    Priority <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    style={{ ...inputBase, borderColor: fieldBorder('priority'), cursor: 'pointer' }}
                    {...bindFocus('priority')}
                  >
                    {PRIORITIES.map((opt) => (
                      <option key={opt.value || 'empty'} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  {errors.priority && (
                    <p style={{ margin: '8px 0 0', fontSize: '0.8125rem', color: '#dc2626' }}>{errors.priority}</p>
                  )}
                </div>
              </div>

              <div>
                <label style={labelStyle}>
                  Description <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={5}
                  maxLength={2000}
                  placeholder="What did you observe? When did it start? Anything you already tried?"
                  style={{
                    ...inputBase,
                    borderColor: fieldBorder('description'),
                    resize: 'vertical',
                    minHeight: '120px',
                    lineHeight: 1.55,
                  }}
                  {...bindFocus('description')}
                />
                {errors.description && (
                  <p style={{ margin: '8px 0 0', fontSize: '0.8125rem', color: '#dc2626' }}>{errors.description}</p>
                )}
                <p style={{ margin: '6px 0 0', fontSize: '0.75rem', color: '#94a3b8' }}>
                  {formData.description.length}/2000
                </p>
              </div>
            </div>
          </div>

          {formData.category !== 'OTHER' && (
            <div style={sectionShell}>
              <SectionHeader icon={MapPin} title="Where?" subtitle="Location helps technicians find the right place." />
              <div style={{ padding: '24px' }}>
                <div style={{ marginBottom: '22px' }}>
                  <label style={labelStyle}>
                    Location <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="e.g. Building A, Floor 2, Room 204"
                    maxLength={200}
                    style={{ ...inputBase, borderColor: fieldBorder('location') }}
                    {...bindFocus('location')}
                  />
                  {errors.location && (
                    <p style={{ margin: '8px 0 0', fontSize: '0.8125rem', color: '#dc2626' }}>{errors.location}</p>
                  )}
                </div>

                <div>
                  <label style={labelStyle}>
                    Related resource <span style={{ fontWeight: 500, color: '#94a3b8' }}>(optional)</span>
                  </label>
                  {loadingResources ? (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '16px',
                        background: '#f8fafc',
                        borderRadius: '12px',
                        border: '1px solid #e2e8f0',
                      }}
                    >
                      <Loader2 size={22} color="#6366f1" style={{ animation: 'spin 0.9s linear infinite' }} />
                      <span style={{ color: '#64748b', fontSize: '0.875rem' }}>Loading resources…</span>
                    </div>
                  ) : (
                    <select
                      name="resourceId"
                      value={formData.resourceId}
                      onChange={handleChange}
                      style={{ ...inputBase, cursor: 'pointer' }}
                      {...bindFocus('resourceId')}
                    >
                      <option value="">None — not tied to a catalogue resource</option>
                      {resources.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} — {r.location}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </div>
          )}

          <div style={sectionShell}>
            <SectionHeader icon={ImageIcon} title="Photos" subtitle="Up to three images (JPEG, PNG, WebP)." />
            <div style={{ padding: '24px' }}>
              <AttachmentUploader onFilesChange={setAttachments} />
              {Object.keys(uploadProgress).length > 0 && (
                <div style={{ marginTop: '20px' }}>
                  {Object.entries(uploadProgress).map(([index, progress]) => (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        marginBottom: '10px',
                      }}
                    >
                      <div
                        style={{
                          flex: 1,
                          height: '8px',
                          background: '#e2e8f0',
                          borderRadius: '999px',
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            width: `${progress}%`,
                            background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                            borderRadius: '999px',
                            transition: 'width 0.2s ease',
                          }}
                        />
                      </div>
                      <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#4f46e5', minWidth: '40px' }}>
                        {progress}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div style={sectionShell}>
            <SectionHeader icon={Mail} title="Contact" subtitle="Optional — for follow-up outside the app." />
            <div style={{ padding: '24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '18px' }}>
                <div>
                  <label style={labelStyle}>Email</label>
                  <input
                    type="email"
                    name="preferredContactEmail"
                    value={formData.preferredContactEmail}
                    onChange={handleChange}
                    placeholder="you@university.edu"
                    style={{ ...inputBase, borderColor: fieldBorder('preferredContactEmail') }}
                    {...bindFocus('preferredContactEmail')}
                  />
                  {errors.preferredContactEmail && (
                    <p style={{ margin: '8px 0 0', fontSize: '0.8125rem', color: '#dc2626' }}>
                      {errors.preferredContactEmail}
                    </p>
                  )}
                </div>
                <div>
                  <label style={labelStyle}>Phone</label>
                  <input
                    type="tel"
                    name="preferredContactPhone"
                    value={formData.preferredContactPhone}
                    onChange={handleChange}
                    placeholder="+94 …"
                    style={{ ...inputBase, borderColor: fieldBorder('preferredContactPhone') }}
                    {...bindFocus('preferredContactPhone')}
                  />
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '14px',
              marginTop: '8px',
            }}
          >
            <button
              type="button"
              onClick={() => navigate('/tickets/my')}
              style={{
                padding: '14px 20px',
                fontSize: '0.9375rem',
                fontWeight: 600,
                color: '#64748b',
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <ArrowLeft size={18} />
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: '14px 28px',
                fontSize: '0.9375rem',
                fontWeight: 700,
                color: '#ffffff',
                background: submitting ? '#a5b4fc' : 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                border: 'none',
                borderRadius: '12px',
                cursor: submitting ? 'not-allowed' : 'pointer',
                boxShadow: submitting ? 'none' : '0 8px 24px rgba(79, 70, 229, 0.35)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
              }}
            >
              {submitting ? (
                <>
                  <Loader2 size={20} style={{ animation: 'spin 0.9s linear infinite' }} />
                  Submitting…
                </>
              ) : (
                <>
                  <Send size={20} strokeWidth={2.25} />
                  Submit ticket
                </>
              )}
            </button>
          </div>

          <p
            style={{
              margin: '28px 0 0',
              textAlign: 'center',
              fontSize: '0.8125rem',
              color: '#94a3b8',
              lineHeight: 1.5,
            }}
          >
            Urgent safety issues should also be reported through your campus emergency procedures.
          </p>
        </form>
      </div>
    </div>
  );
};

export default TicketFormPage;
