import React, { useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MapPin, Clock, Calendar, ShieldCheck, CheckCircle2, AlertTriangle, ArrowLeft } from 'lucide-react';
import { tourService } from '../services/tourService.js';
import { bookingService } from '../services/bookingService.js';
import { useAuth } from '../features/auth/AuthContext.js';
import { formatCurrency, formatDate } from '../utils/formatters.js';
import { LoadingSpinner } from '../components/LoadingSpinner.js';
import { InlineError } from '../components/InlineError.js';
import { Modal } from '../components/Modal.js';
import { TourImage } from '../components/TourImage.js';
import { SeatSelector } from '../features/booking/SeatSelector.js';
import { HoldTimer } from '../features/booking/HoldTimer.js';
import type { DepartureDTO, BookingDTO } from '@travelx/contracts';

export const TourDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();

  const [selectedDeparture, setSelectedDeparture] = useState<DepartureDTO | null>(null);
  const [requestedSeats, setRequestedSeats] = useState(1);
  const bookingAttempt = useRef<{ signature: string; key: string } | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState<BookingDTO | null>(null);
  const [errorModalMsg, setErrorModalMsg] = useState<string | null>(null);

  const { data: tourData, isLoading: tourLoading, error: tourError } = useQuery({
    queryKey: ['tour', id],
    queryFn: () => tourService.getTourById(id!),
    enabled: !!id
  });

  const { data: depData, isLoading: depLoading, error: depError, refetch: refetchDepartures } = useQuery({
    queryKey: ['departures', id],
    queryFn: () => tourService.getDepartures(id!),
    enabled: !!id,
    refetchInterval: 20000
  });
  const currentDeparture = depData?.departures.find((dep) => dep.id === selectedDeparture?.id) ?? null;
  const seatCount = currentDeparture ? Math.min(requestedSeats, currentDeparture.availableSeats, 30) : 0;

  const bookingMutation = useMutation({
    mutationFn: async () => {
      if (!currentDeparture || !id || seatCount < 1) throw new Error('Please select an available departure date');
      // Reuse the same key on network retries for this exact seat selection.
      const signature = `${id}:${currentDeparture.id}:${seatCount}`;
      if (bookingAttempt.current?.signature !== signature) {
        bookingAttempt.current = { signature, key: crypto.randomUUID() };
      }
      return bookingService.createBooking({
        tourId: id,
        departureId: currentDeparture.id,
        seats: seatCount,
        idempotencyKey: bookingAttempt.current.key
      });
    },
    onSuccess: (data) => {
      bookingAttempt.current = null;
      setBookingSuccess(data.booking);
      void queryClient.invalidateQueries({ queryKey: ['departures', id] });
      void queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
    },
    onError: (err: Error) => {
      setErrorModalMsg(err.message);
      void refetchDepartures();
    }
  });

  if (tourLoading) {
    return <LoadingSpinner message="Retrieving tour experience details..." />;
  }

  if (tourError || !tourData?.tour) {
    return (
      <div className="shell" style={{ padding: '3rem 0' }}>
        <InlineError message={(tourError as Error)?.message || 'Tour not found'} />
        <Link to="/" className="button button-secondary">
          <ArrowLeft size={16} /> Back to marketplace
        </Link>
      </div>
    );
  }

  const tour = tourData.tour;
  const departures = depData?.departures || [];

  return (
    <div className="shell" style={{ padding: '3rem 0' }}>
      <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--color-muted)', marginBottom: '1.5rem', textDecoration: 'none', fontWeight: 600 }}>
        <ArrowLeft size={16} /> Back to all tours
      </Link>

      <div className="tour-detail-grid">
        {/* Left Column: Tour Description */}
        <div>
          <TourImage tour={tour} className="tour-detail-image" />
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <span className="tour-badge">{tour.category}</span>
            <span style={{ fontSize: '0.875rem', color: 'var(--color-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <Clock size={16} /> {tour.durationHours} hours
            </span>
          </div>

          <h1 className="serif" style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>
            {tour.title}
          </h1>

          <div style={{ display: 'flex', gap: '1.5rem', color: 'var(--color-muted)', fontSize: '0.95rem', marginBottom: '2rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <MapPin size={18} color="var(--color-accent)" />
              {tour.destination}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <strong>Meeting Location:</strong> {tour.meetingLocation}
            </span>
          </div>

          <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', padding: '2rem', border: '1px solid var(--color-border)', marginBottom: '2rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>About this experience</h3>
            <p style={{ lineHeight: 1.8, color: '#374151', whiteSpace: 'pre-line' }}>
              {tour.description}
            </p>
          </div>

          <div style={{ background: 'var(--color-brand-light)', padding: '1.5rem', borderRadius: 'var(--radius-md)', display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <ShieldCheck size={32} color="var(--color-brand)" style={{ flexShrink: 0 }} />
            <div style={{ fontSize: '0.875rem', color: 'var(--color-brand)' }}>
              <strong>Atomic Capacity Reservation Policy:</strong> When you submit a booking request,
              TravelX locks seats via a temporary time-limited hold. The operator will review and confirm
              before your hold window expires.
            </div>
          </div>
        </div>

        {/* Right Column: Departures & Booking Box */}
        <div style={{ background: '#ffffff', borderRadius: 'var(--radius-lg)', padding: '2rem', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '1.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem' }}>
            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--color-muted)' }}>Price per participant</span>
              <div className="tour-price" style={{ fontSize: '1.75rem' }}>
                {formatCurrency(tour.price, tour.currency)}
              </div>
            </div>
          </div>

          <h4 style={{ marginBottom: '1rem' }}>Select a Scheduled Departure:</h4>

          {depLoading ? (
            <LoadingSpinner message="Checking date-specific departures..." />
          ) : depError ? (
            <div><InlineError message={(depError as Error).message} /><button type="button" className="button button-secondary" onClick={() => void refetchDepartures()}>Try again</button></div>
          ) : departures.length === 0 ? (
            <div style={{ padding: '1.5rem', background: '#f9fafb', borderRadius: 'var(--radius-md)', textAlign: 'center', color: 'var(--color-muted)' }}>
              No upcoming departures scheduled yet for this tour.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.5rem' }}>
              {departures.map((dep) => {
                const isSelected = currentDeparture?.id === dep.id;
                const isSoldOut = dep.availableSeats <= 0;

                return (
                  <button
                    type="button"
                    className="departure-option"
                    key={dep.id}
                    aria-pressed={isSelected}
                    disabled={isSoldOut}
                    onClick={() => { setSelectedDeparture(dep); setRequestedSeats(1); }}
                    style={{
                      padding: '1rem',
                      borderRadius: 'var(--radius-md)',
                      border: `2px solid ${isSelected ? 'var(--color-brand)' : 'var(--color-border)'}`,
                      background: isSoldOut ? '#f3f4f6' : isSelected ? 'var(--color-brand-light)' : '#ffffff',
                      cursor: isSoldOut ? 'not-allowed' : 'pointer',
                      opacity: isSoldOut ? 0.6 : 1,
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Calendar size={18} color="var(--color-brand)" />
                        <strong>{formatDate(dep.startsAt)}</strong>
                      </div>
                      <span
                        style={{
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          color: isSoldOut ? 'var(--color-danger)' : 'var(--color-success)'
                        }}
                      >
                        {isSoldOut ? 'Sold out' : `${dep.availableSeats} seats left`}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {currentDeparture && (
            <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1.25rem', marginBottom: '1.5rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <SeatSelector
                  seats={seatCount}
                  maxSeats={currentDeparture.availableSeats}
                  onChange={(s) => setRequestedSeats(s)}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: 700, margin: '1rem 0' }}>
                <span>Total Amount:</span>
                <span style={{ color: 'var(--color-brand)' }}>
                  {formatCurrency(tour.price * seatCount, tour.currency)}
                </span>
              </div>
            </div>
          )}

          {user ? (
            user.role === 'traveler' ? (
              <button
                onClick={() => bookingMutation.mutate()}
                disabled={!currentDeparture || bookingMutation.isPending || seatCount < 1}
                className="button button-primary"
                style={{ width: '100%', padding: '0.9rem' }}
              >
                {bookingMutation.isPending ? 'Reserving Seat Hold...' : 'Request Booking'}
              </button>
            ) : (
              <div style={{ padding: '0.75rem', background: '#fef3c7', color: '#92400e', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', textAlign: 'center' }}>
                Signed in as {user.role}. Bookings can only be submitted by travelers.
              </div>
            )
          ) : (
            <Link
              to="/login"
              className="button button-primary"
              style={{ width: '100%', padding: '0.9rem' }}
            >
              Sign In to Reserve Seats
            </Link>
          )}
        </div>
      </div>

      {/* Booking Success Modal */}
      <Modal
        isOpen={!!bookingSuccess}
        onClose={() => {
          setBookingSuccess(null);
          navigate('/dashboard');
        }}
        title="Reservation Request Submitted!"
      >
        {bookingSuccess && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <CheckCircle2 size={48} color="var(--color-success)" style={{ margin: '0 auto 0.75rem' }} />
              <h4>Pending Operator Review</h4>
              <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }}>
                Reference ID: <code>{bookingSuccess.id}</code>
              </p>
            </div>

            <div style={{ background: '#f9fafb', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>Tour:</span>
                <strong>{bookingSuccess.tourTitle}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>Participants:</span>
                <strong>{bookingSuccess.seats} seat(s)</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>Total Amount:</span>
                <strong>{formatCurrency(bookingSuccess.totalPrice)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--color-border)' }}>
                <span>Seat Hold Guarantee:</span>
                {bookingSuccess.expiresAt && <HoldTimer expiresAt={bookingSuccess.expiresAt} />}
              </div>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'var(--color-muted)', marginBottom: '1.5rem' }}>
              The operator has been notified and can confirm or decline your request. You can review
              status updates in your dashboard.
            </p>

            <button
              onClick={() => {
                setBookingSuccess(null);
                navigate('/dashboard');
              }}
              className="button button-dark"
              style={{ width: '100%' }}
            >
              Go to My Dashboard
            </button>
          </div>
        )}
      </Modal>

      {/* Error Modal */}
      <Modal
        isOpen={!!errorModalMsg}
        onClose={() => setErrorModalMsg(null)}
        title="Booking Request Failed"
      >
        <div style={{ textAlign: 'center' }}>
          <AlertTriangle size={48} color="var(--color-danger)" style={{ margin: '0 auto 1rem' }} />
          <p style={{ color: 'var(--color-dark)', marginBottom: '1.5rem' }}>
            {errorModalMsg}
          </p>
          <button onClick={() => setErrorModalMsg(null)} className="button button-secondary">
            Dismiss
          </button>
        </div>
      </Modal>
    </div>
  );
};

