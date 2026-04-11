import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarPlus, ChevronLeft, ChevronRight, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import useBookings from '../hooks/useBookings';
import BookingCard from '../components/bookings/BookingCard';

const pageWrap = {
  minHeight: 'calc(100vh - 56px)',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
  background: 'linear-gradient(165deg, #f8fafc 0%, #eef2ff 42%, #faf5ff 100%)',
  padding: 'clamp(24px, 5vw, 48px) clamp(16px, 4vw, 32px) 56px',
};

const inner = {
  maxWidth: '1100px',
  margin: '0 auto',
};

const heroCard = {
  position: 'relative',
  overflow: 'hidden',
  borderRadius: '20px',
  padding: 'clamp(24px, 4vw, 40px)',
  marginBottom: '28px',
  background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 45%, #6366f1 100%)',
  boxShadow: '0 20px 50px -12px rgba(79, 70, 229, 0.45)',
  border: '1px solid rgba(255,255,255,0.12)',
};

const heroPattern = {
  position: 'absolute',
  inset: 0,
  opacity: 0.15,
  backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
  pointerEvents: 'none',
};

const btnPrimary = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '8px',
  padding: '12px 20px',
  fontSize: '0.9375rem',
  fontWeight: 600,
  color: '#4f46e5',
  background: '#ffffff',
  border: 'none',
  borderRadius: '12px',
  cursor: 'pointer',
  boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
};

const btnGhost = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: '8px',
  padding: '12px 18px',
  fontSize: '0.875rem',
  fontWeight: 600,
  color: 'rgba(255,255,255,0.95)',
  background: 'rgba(255,255,255,0.15)',
  border: '1px solid rgba(255,255,255,0.35)',
  borderRadius: '12px',
  cursor: 'pointer',
};

const spinnerBox = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '64px 24px',
  background: '#ffffff',
  borderRadius: '20px',
  border: '1px solid rgba(226, 232, 240, 0.9)',
  boxShadow: '0 4px 24px rgba(15, 23, 42, 0.05)',
};

const MyBookingsPage = () => {
  const navigate = useNavigate();
  const {
    bookings,
    loading,
    error,
    page,
    totalPages,
    totalElements,
    setPage,
    refresh,
  } = useBookings('my', {}, 0, 10, 20000);

  const pendingCount = bookings.filter((b) => b.status === 'PENDING').length;
  const approvedCount = bookings.filter((b) => b.status === 'APPROVED').length;

  return (
    <div style={pageWrap}>
      <div style={inner}>
        <header style={heroCard}>
          <div style={heroPattern} aria-hidden />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '20px',
              }}
            >
              <div style={{ flex: '1 1 280px' }}>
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
                  Your schedule
                </div>
                <h1
                  style={{
                    margin: '0 0 10px',
                    fontSize: 'clamp(1.75rem, 4vw, 2.25rem)',
                    fontWeight: 800,
                    color: '#ffffff',
                    letterSpacing: '-0.03em',
                    lineHeight: 1.15,
                  }}
                >
                  My bookings
                </h1>
                <p
                  style={{
                    margin: 0,
                    maxWidth: '420px',
                    fontSize: '1rem',
                    lineHeight: 1.55,
                    color: 'rgba(255,255,255,0.88)',
                  }}
                >
                  Review upcoming reservations, track approvals, and manage spaces you have requested.
                </p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
                <button
                  type="button"
                  style={btnPrimary}
                  onMouseDown={(e) => {
                    e.currentTarget.style.transform = 'scale(0.98)';
                  }}
                  onMouseUp={(e) => {
                    e.currentTarget.style.transform = '';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = '';
                  }}
                  onClick={() => navigate('/bookings/new')}
                >
                  <CalendarPlus size={18} strokeWidth={2.25} />
                  New booking
                </button>
                <button type="button" style={btnGhost} onClick={() => refresh()}>
                  <RefreshCw size={16} />
                  Refresh
                </button>
              </div>
            </div>

            {!loading && !error && bookings.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginTop: '28px',
                  paddingTop: '24px',
                  borderTop: '1px solid rgba(255,255,255,0.2)',
                }}
              >
                {[
                  { label: 'Total', value: totalElements ?? bookings.length, accent: '#fff' },
                  { label: 'This page', value: bookings.length, accent: 'rgba(255,255,255,0.85)' },
                  { label: 'Pending', value: pendingCount, accent: '#fde047' },
                  { label: 'Approved', value: approvedCount, accent: '#86efac' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    style={{
                      padding: '12px 18px',
                      minWidth: '100px',
                      background: 'rgba(255,255,255,0.1)',
                      borderRadius: '14px',
                      border: '1px solid rgba(255,255,255,0.18)',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                        color: 'rgba(255,255,255,0.65)',
                        marginBottom: '4px',
                      }}
                    >
                      {stat.label}
                    </div>
                    <div style={{ fontSize: '1.375rem', fontWeight: 800, color: stat.accent }}>{stat.value}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </header>

        {loading && (
          <div style={spinnerBox}>
            <Loader2
              size={40}
              color="#6366f1"
              strokeWidth={2.5}
              style={{ animation: 'spin 0.9s linear infinite' }}
            />
            <p style={{ margin: '16px 0 0', fontSize: '0.9375rem', color: '#64748b', fontWeight: 500 }}>
              Loading your bookings…
            </p>
          </div>
        )}

        {error && !loading && (
          <div
            style={{
              padding: '28px 24px',
              textAlign: 'center',
              background: '#ffffff',
              borderRadius: '20px',
              border: '1px solid #fecaca',
              boxShadow: '0 4px 24px rgba(15, 23, 42, 0.05)',
            }}
          >
            <p style={{ margin: '0 0 16px', color: '#b91c1c', fontSize: '0.9375rem' }}>{error}</p>
            <button
              type="button"
              onClick={refresh}
              style={{
                ...btnPrimary,
                color: '#ffffff',
                background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
              }}
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && bookings.length === 0 && (
          <div
            style={{
              textAlign: 'center',
              padding: '56px 28px',
              background: '#ffffff',
              borderRadius: '20px',
              border: '1px solid rgba(226, 232, 240, 0.95)',
              boxShadow: '0 4px 32px rgba(15, 23, 42, 0.06)',
            }}
          >
            <div
              style={{
                width: '72px',
                height: '72px',
                margin: '0 auto 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '20px',
                background: 'linear-gradient(135deg, #eef2ff, #f5f3ff)',
                border: '1px solid #e0e7ff',
              }}
            >
              <CalendarPlus size={32} color="#6366f1" strokeWidth={2} />
            </div>
            <h3 style={{ margin: '0 0 8px', fontSize: '1.25rem', fontWeight: 700, color: '#0f172a' }}>
              No bookings yet
            </h3>
            <p style={{ margin: '0 0 24px', color: '#64748b', fontSize: '0.9375rem', maxWidth: '360px', marginLeft: 'auto', marginRight: 'auto', lineHeight: 1.6 }}>
              When you request a room or resource, it will show up here with live status updates.
            </p>
            <button type="button" style={btnPrimary} onClick={() => navigate('/bookings/new')}>
              <CalendarPlus size={18} strokeWidth={2.25} />
              Create your first booking
            </button>
          </div>
        )}

        {!loading && !error && bookings.length > 0 && (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))',
                gap: '22px',
              }}
            >
              {bookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} onCancel={refresh} />
              ))}
            </div>

            {totalPages > 1 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '12px',
                  marginTop: '36px',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 0}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px 18px',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: page === 0 ? '#94a3b8' : '#475569',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    cursor: page === 0 ? 'not-allowed' : 'pointer',
                    opacity: page === 0 ? 0.7 : 1,
                    boxShadow: page === 0 ? 'none' : '0 2px 12px rgba(15, 23, 42, 0.06)',
                  }}
                >
                  <ChevronLeft size={18} />
                  Previous
                </button>
                <span
                  style={{
                    padding: '10px 20px',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: '#334155',
                    background: '#ffffff',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 2px 12px rgba(15, 23, 42, 0.04)',
                  }}
                >
                  Page {page + 1} of {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage(page + 1)}
                  disabled={page >= totalPages - 1}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '10px 18px',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: page >= totalPages - 1 ? '#94a3b8' : '#475569',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '12px',
                    cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer',
                    opacity: page >= totalPages - 1 ? 0.7 : 1,
                    boxShadow: page >= totalPages - 1 ? 'none' : '0 2px 12px rgba(15, 23, 42, 0.06)',
                  }}
                >
                  Next
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MyBookingsPage;
