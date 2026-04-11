import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Loader2,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import bookingService from '../services/bookingService';
import resourceService from '../services/resourceService';
import ConflictAlert from '../components/bookings/ConflictAlert';

const TYPE_META = {
  LECTURE_HALL: { label: 'Lecture hall', color: '#2563eb', bg: '#dbeafe' },
  LAB: { label: 'Lab', color: '#db2777', bg: '#fce7f3' },
  MEETING_ROOM: { label: 'Meeting room', color: '#16a34a', bg: '#dcfce7' },
  EQUIPMENT: { label: 'Equipment', color: '#d97706', bg: '#fef3c7' },
};

const pageWrap = {
  minHeight: 'calc(100vh - 56px)',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
  background: 'linear-gradient(165deg, #f8fafc 0%, #eef2ff 42%, #faf5ff 100%)',
  padding: 'clamp(24px, 5vw, 48px) clamp(16px, 4vw, 32px) 56px',
};

const inner = { maxWidth: '960px', margin: '0 auto' };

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
  display: 'block',
  marginBottom: '8px',
  fontSize: '0.8125rem',
  fontWeight: 600,
  color: '#475569',
  letterSpacing: '0.02em',
};

const BookingRequestPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [resources, setResources] = useState([]);
  const [loadingResources, setLoadingResources] = useState(true);
  const [selectedResource, setSelectedResource] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [conflictError, setConflictError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const [formData, setFormData] = useState({
    date: '',
    startTime: '09:00',
    endTime: '10:00',
    purpose: '',
    expectedAttendees: '',
  });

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
      setConflictError(err.response?.data?.message || err.message || 'Failed to load resources');
    } finally {
      setLoadingResources(false);
    }
  };

  const handleResourceSelect = (resource) => {
    setSelectedResource(resource);
    setStep(2);
    setConflictError(null);
  };

  const handleBack = () => {
    setStep(1);
    setSelectedResource(null);
    setConflictError(null);
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (conflictError) {
      setConflictError(null);
    }
  };

  const validate = () => {
    const newErrors = {};
    const today = new Date().toISOString().split('T')[0];

    if (!formData.date) {
      newErrors.date = 'Date is required';
    } else if (formData.date < today) {
      newErrors.date = 'Date cannot be in the past';
    }

    if (!formData.startTime) {
      newErrors.startTime = 'Start time is required';
    }

    if (!formData.endTime) {
      newErrors.endTime = 'End time is required';
    } else if (formData.endTime <= formData.startTime) {
      newErrors.endTime = 'End time must be after start time';
    }

    if (!formData.purpose.trim()) {
      newErrors.purpose = 'Purpose is required';
    }

    if (formData.expectedAttendees && formData.expectedAttendees < 1) {
      newErrors.expectedAttendees = 'Must be at least 1';
    }

    if (selectedResource) {
      if (formData.startTime < selectedResource.availabilityStart) {
        newErrors.startTime = `Start time must be after ${selectedResource.availabilityStart}`;
      }
      if (formData.endTime > selectedResource.availabilityEnd) {
        newErrors.endTime = `End time must be before ${selectedResource.availabilityEnd}`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setConflictError(null);

    if (!validate()) return;

    setSubmitting(true);
    try {
      const bookingData = {
        resourceId: selectedResource.id,
        date: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
        purpose: formData.purpose.trim(),
        expectedAttendees: formData.expectedAttendees ? parseInt(formData.expectedAttendees, 10) : null,
      };

      await bookingService.createBooking(bookingData);
      setSuccessMessage('Your booking request was submitted successfully.');

      setTimeout(() => {
        navigate('/bookings/my');
      }, 2000);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        'Could not submit booking. Please try again.';
      setConflictError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const fieldBorder = (name) => (errors[name] ? '#f87171' : '#e2e8f0');

  const stepPill = (active, done, num, title) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '10px 16px',
        borderRadius: '14px',
        background: active ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.08)',
        border: active ? '1px solid rgba(255,255,255,0.45)' : '1px solid rgba(255,255,255,0.15)',
        opacity: done || active ? 1 : 0.75,
      }}
    >
      <span
        style={{
          width: '28px',
          height: '28px',
          borderRadius: '9px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.8125rem',
          fontWeight: 800,
          color: done ? '#16a34a' : active ? '#4f46e5' : 'rgba(255,255,255,0.9)',
          background: done ? '#dcfce7' : active ? '#ffffff' : 'rgba(255,255,255,0.15)',
        }}
      >
        {done ? <CheckCircle2 size={16} /> : num}
      </span>
      <span
        style={{
          fontSize: '0.8125rem',
          fontWeight: 700,
          color: '#ffffff',
          letterSpacing: '0.02em',
        }}
      >
        {title}
      </span>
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
            <p style={{ margin: 0, fontSize: '0.9375rem', color: '#166534' }}>
              Taking you to <strong>My bookings</strong>…
            </p>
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
            marginBottom: '28px',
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
              onClick={() => (step === 1 ? navigate('/bookings/my') : handleBack())}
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
              {step === 1 ? 'Back to my bookings' : 'Change resource'}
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
              New request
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
              Request a booking
            </h1>
            <p
              style={{
                margin: '0 0 22px',
                maxWidth: '460px',
                fontSize: '1rem',
                lineHeight: 1.55,
                color: 'rgba(255,255,255,0.88)',
              }}
            >
              Choose an active resource, then pick a time and purpose. We will check for conflicts before confirming.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px' }}>
              {stepPill(step === 1, step > 1, 1, 'Choose resource')}
              <ChevronRight size={18} color="rgba(255,255,255,0.5)" />
              {stepPill(step === 2, false, 2, 'Date & details')}
            </div>
          </div>
        </header>

        {conflictError && step === 2 && <ConflictAlert message={conflictError} onDismiss={() => setConflictError(null)} />}
        {conflictError && step === 1 && (
          <div style={{ marginBottom: '20px' }}>
            <ConflictAlert message={conflictError} onDismiss={() => setConflictError(null)} />
          </div>
        )}

        {step === 1 && (
          <section>
            <h2
              style={{
                margin: '0 0 6px',
                fontSize: '1.125rem',
                fontWeight: 700,
                color: '#0f172a',
              }}
            >
              Select a resource
            </h2>
            <p style={{ margin: '0 0 22px', fontSize: '0.9375rem', color: '#64748b' }}>
              Only resources marked <strong>active</strong> are listed. Tap a card to continue.
            </p>

            {loadingResources ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '56px 24px',
                  background: '#ffffff',
                  borderRadius: '20px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 24px rgba(15, 23, 42, 0.05)',
                }}
              >
                <Loader2 size={36} color="#6366f1" style={{ animation: 'spin 0.9s linear infinite' }} />
                <p style={{ margin: '16px 0 0', color: '#64748b', fontWeight: 500 }}>Loading resources…</p>
              </div>
            ) : resources.length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '48px 28px',
                  background: '#ffffff',
                  borderRadius: '20px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 24px rgba(15, 23, 42, 0.05)',
                }}
              >
                <CalendarPlus size={40} color="#94a3b8" style={{ marginBottom: '16px' }} />
                <p style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: '#334155' }}>
                  No resources available right now
                </p>
                <p style={{ margin: '8px 0 0', fontSize: '0.875rem', color: '#64748b' }}>
                  Check back later or contact an administrator.
                </p>
              </div>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))',
                  gap: '16px',
                }}
              >
                {resources.map((resource) => {
                  const meta = TYPE_META[resource.type] || {
                    label: resource.type || 'Resource',
                    color: '#6366f1',
                    bg: '#eef2ff',
                  };
                  return (
                    <button
                      key={resource.id}
                      type="button"
                      onClick={() => handleResourceSelect(resource)}
                      style={{
                        textAlign: 'left',
                        padding: '20px',
                        background: '#ffffff',
                        borderRadius: '16px',
                        border: '1px solid #e2e8f0',
                        cursor: 'pointer',
                        boxShadow: '0 4px 20px rgba(15, 23, 42, 0.05)',
                        transition: 'transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-3px)';
                        e.currentTarget.style.boxShadow = '0 12px 40px rgba(79, 70, 229, 0.12)';
                        e.currentTarget.style.borderColor = '#c7d2fe';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = '0 4px 20px rgba(15, 23, 42, 0.05)';
                        e.currentTarget.style.borderColor = '#e2e8f0';
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', marginBottom: '12px' }}>
                        <div
                          style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '12px',
                            background: meta.bg,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Building2 size={22} color={meta.color} strokeWidth={2} />
                        </div>
                        <span
                          style={{
                            fontSize: '10px',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.06em',
                            color: meta.color,
                            background: meta.bg,
                            padding: '4px 10px',
                            borderRadius: '999px',
                          }}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <h3 style={{ margin: '0 0 8px', fontSize: '1.0625rem', fontWeight: 700, color: '#0f172a' }}>
                        {resource.name}
                      </h3>
                      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '6px', marginBottom: '10px' }}>
                        <MapPin size={15} color="#94a3b8" style={{ marginTop: '2px', flexShrink: 0 }} />
                        <span style={{ fontSize: '0.875rem', color: '#64748b', lineHeight: 1.45 }}>{resource.location}</span>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          fontSize: '0.8125rem',
                          color: '#64748b',
                          paddingTop: '12px',
                          borderTop: '1px solid #f1f5f9',
                        }}
                      >
                        <Clock size={14} color="#94a3b8" />
                        <span>
                          {resource.availabilityStart} – {resource.availabilityEnd}
                        </span>
                        {resource.capacity != null && (
                          <>
                            <span style={{ color: '#cbd5e1' }}>·</span>
                            <span>Capacity {resource.capacity}</span>
                          </>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {step === 2 && selectedResource && (
          <div
            style={{
              background: '#ffffff',
              borderRadius: '20px',
              border: '1px solid rgba(226, 232, 240, 0.95)',
              boxShadow: '0 4px 32px rgba(15, 23, 42, 0.06)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                padding: '22px 24px',
                background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: '16px',
              }}
            >
              <div>
                <h2 style={{ margin: '0 0 6px', fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' }}>
                  Booking details
                </h2>
                <p style={{ margin: 0, fontSize: '0.9375rem', color: '#64748b' }}>
                  <strong style={{ color: '#334155' }}>{selectedResource.name}</strong>
                  <span style={{ color: '#cbd5e1', margin: '0 8px' }}>·</span>
                  {selectedResource.location}
                </p>
              </div>
              <button
                type="button"
                onClick={handleBack}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '10px 16px',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  color: '#4f46e5',
                  background: '#ffffff',
                  border: '1px solid #e0e7ff',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(79, 70, 229, 0.08)',
                }}
              >
                <ArrowLeft size={16} />
                Different resource
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ padding: '28px 24px 32px' }}>
              <div style={{ display: 'grid', gap: '22px' }}>
                <div>
                  <label style={labelStyle}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <Calendar size={14} color="#64748b" />
                      Date
                    </span>
                    <span style={{ color: '#ef4444' }}> *</span>
                  </label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    min={new Date().toISOString().split('T')[0]}
                    style={{ ...inputBase, borderColor: fieldBorder('date') }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#818cf8';
                      e.target.style.boxShadow = '0 0 0 3px rgba(129, 140, 248, 0.25)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = fieldBorder('date');
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                  {errors.date && (
                    <p style={{ margin: '8px 0 0', fontSize: '0.8125rem', color: '#dc2626' }}>{errors.date}</p>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '18px' }}>
                  <div>
                    <label style={labelStyle}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <Clock size={14} color="#64748b" />
                        Start time
                      </span>
                      <span style={{ color: '#ef4444' }}> *</span>
                    </label>
                    <input
                      type="time"
                      name="startTime"
                      value={formData.startTime}
                      onChange={handleChange}
                      style={{ ...inputBase, borderColor: fieldBorder('startTime') }}
                      onFocus={(e) => {
                        e.target.style.borderColor = '#818cf8';
                        e.target.style.boxShadow = '0 0 0 3px rgba(129, 140, 248, 0.25)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = fieldBorder('startTime');
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                    {errors.startTime && (
                      <p style={{ margin: '8px 0 0', fontSize: '0.8125rem', color: '#dc2626' }}>{errors.startTime}</p>
                    )}
                  </div>
                  <div>
                    <label style={labelStyle}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <Clock size={14} color="#64748b" />
                        End time
                      </span>
                      <span style={{ color: '#ef4444' }}> *</span>
                    </label>
                    <input
                      type="time"
                      name="endTime"
                      value={formData.endTime}
                      onChange={handleChange}
                      style={{ ...inputBase, borderColor: fieldBorder('endTime') }}
                      onFocus={(e) => {
                        e.target.style.borderColor = '#818cf8';
                        e.target.style.boxShadow = '0 0 0 3px rgba(129, 140, 248, 0.25)';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = fieldBorder('endTime');
                        e.target.style.boxShadow = 'none';
                      }}
                    />
                    {errors.endTime && (
                      <p style={{ margin: '8px 0 0', fontSize: '0.8125rem', color: '#dc2626' }}>{errors.endTime}</p>
                    )}
                  </div>
                </div>

                <div
                  style={{
                    padding: '12px 14px',
                    fontSize: '0.8125rem',
                    color: '#475569',
                    background: '#f8fafc',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                  }}
                >
                  Allowed window for this resource:{' '}
                  <strong style={{ color: '#0f172a' }}>
                    {selectedResource.availabilityStart} – {selectedResource.availabilityEnd}
                  </strong>
                </div>

                <div>
                  <label style={labelStyle}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <FileText size={14} color="#64748b" />
                      Purpose
                    </span>
                    <span style={{ color: '#ef4444' }}> *</span>
                  </label>
                  <textarea
                    name="purpose"
                    rows={4}
                    value={formData.purpose}
                    onChange={handleChange}
                    placeholder="e.g. Team workshop, exam session, club meeting…"
                    style={{
                      ...inputBase,
                      borderColor: fieldBorder('purpose'),
                      resize: 'vertical',
                      minHeight: '100px',
                      lineHeight: 1.5,
                    }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#818cf8';
                      e.target.style.boxShadow = '0 0 0 3px rgba(129, 140, 248, 0.25)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = fieldBorder('purpose');
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                  {errors.purpose && (
                    <p style={{ margin: '8px 0 0', fontSize: '0.8125rem', color: '#dc2626' }}>{errors.purpose}</p>
                  )}
                </div>

                <div>
                  <label style={labelStyle}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <Users size={14} color="#64748b" />
                      Expected attendees
                    </span>
                    <span style={{ marginLeft: '6px', fontWeight: 500, color: '#94a3b8' }}>(optional)</span>
                  </label>
                  <input
                    type="number"
                    name="expectedAttendees"
                    value={formData.expectedAttendees}
                    onChange={handleChange}
                    min="1"
                    placeholder="e.g. 12"
                    style={{ ...inputBase, borderColor: fieldBorder('expectedAttendees') }}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#818cf8';
                      e.target.style.boxShadow = '0 0 0 3px rgba(129, 140, 248, 0.25)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = fieldBorder('expectedAttendees');
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                  {errors.expectedAttendees && (
                    <p style={{ margin: '8px 0 0', fontSize: '0.8125rem', color: '#dc2626' }}>
                      {errors.expectedAttendees}
                    </p>
                  )}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'flex-end',
                  gap: '12px',
                  marginTop: '32px',
                  paddingTop: '24px',
                  borderTop: '1px solid #f1f5f9',
                }}
              >
                <button
                  type="button"
                  onClick={handleBack}
                  style={{
                    padding: '14px 22px',
                    fontSize: '0.9375rem',
                    fontWeight: 600,
                    color: '#475569',
                    background: '#f1f5f9',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    cursor: 'pointer',
                  }}
                >
                  Back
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
                      <CalendarPlus size={20} strokeWidth={2.25} />
                      Submit request
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingRequestPage;
