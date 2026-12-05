import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Calendar,
  Clock,
  PlusCircle,
  Check,
  X,
  Send,
  AlertCircle,
  Eye,
  ShieldCheck,
  Users
} from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext.js';
import { tourService } from '../services/tourService.js';
import { bookingService } from '../services/bookingService.js';
import { authService } from '../services/authService.js';
import { formatCurrency, formatDate } from '../utils/formatters.js';
import { StatusBadge } from '../components/StatusBadge.js';
import { LoadingSpinner } from '../components/LoadingSpinner.js';
import { InlineError } from '../components/InlineError.js';
import { Modal } from '../components/Modal.js';
import { HoldTimer } from '../features/booking/HoldTimer.js';
import { CATEGORIES } from '../utils/constants.js';
import { MAX_TOUR_IMAGE_BYTES, TOUR_IMAGE_MIME_TYPES } from '@travelx/contracts';
import type { TourDTO, DepartureDTO, BookingDTO, UserDTO, CreateTourInput, TourCategory } from '@travelx/contracts';

function readTourImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the tour photo. Choose the file again.'));
    reader.readAsDataURL(file);
  });
}

export const Dashboard: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const queryClient = useQueryClient();

  const [actionMessage, setActionMessage] = useState('');
  const [refreshError, setRefreshError] = useState('');

  // Operator Modals State
  const [isCreateTourOpen, setIsCreateTourOpen] = useState(false);
  const [isAddDepartureOpen, setIsAddDepartureOpen] = useState(false);
  const [selectedTourForDep, setSelectedTourForDep] = useState<string | null>(null);

  // Form states for creating a tour
  const [tourForm, setTourForm] = useState<CreateTourInput>({
    title: '',
    destination: '',
    meetingLocation: '',
    description: '',
    category: 'Safari',
    durationHours: 4,
    price: 10000
  });

  // Form state for creating a departure
  const [depForm, setDepForm] = useState({
    startsAt: '',
    capacity: 20
  });

  // Queries
  const travelerBookings = useQuery({
    queryKey: ['my-bookings'],
    queryFn: () => bookingService.getMyBookings(),
    enabled: user?.role === 'traveler'
  });

  const operatorTours = useQuery({
    queryKey: ['operator-tours'],
    queryFn: () => tourService.getOperatorTours(),
    enabled: user?.role === 'operator'
  });

  const operatorBookings = useQuery({
    queryKey: ['operator-bookings'],
    queryFn: () => bookingService.getOperatorBookings(),
    enabled: user?.role === 'operator'
  });

  const pendingOperators = useQuery({
    queryKey: ['pending-operators'],
    queryFn: () => authService.getPendingOperators(),
    enabled: user?.role === 'admin'
  });

  // Mutations
  const createTourMutation = useMutation({
    mutationFn: async (photo: File | null) => {
      if (!photo || photo.size === 0 || photo.size > MAX_TOUR_IMAGE_BYTES || !TOUR_IMAGE_MIME_TYPES.some((type) => type === photo.type)) {
        throw new Error('Choose a JPEG, PNG, or WebP image up to 512 KB.');
      }
      const imageDataUrl = await readTourImage(photo);
      return tourService.createTour({ ...tourForm, imageDataUrl });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['operator-tours'] });
      setIsCreateTourOpen(false);
      setActionMessage('Tour draft created. Add a departure date, then publish when ready.');
      setTourForm({
        title: '',
        destination: '',
        meetingLocation: '',
        description: '',
        category: 'Safari',
        durationHours: 4,
        price: 10000
      });
    }
  });

  const publishTourMutation = useMutation({
    mutationFn: (tourId: string) => tourService.publishTour(tourId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['operator-tours'] });
      queryClient.invalidateQueries({ queryKey: ['tours'] });
      setActionMessage('Your tour is now published and visible to travelers.');
    }
  });

  const createDepartureMutation = useMutation({
    mutationFn: () =>
      tourService.createDeparture({
        tourId: selectedTourForDep!,
        startsAt: (() => {
          const date = new Date(depForm.startsAt);
          if (!Number.isFinite(date.getTime()) || date.getTime() <= Date.now() + 3600000) {
            throw new Error('Select a departure at least one hour in the future.');
          }
          return date.toISOString();
        })(),
        capacity: depForm.capacity
      }),
    onSuccess: () => {
      setIsAddDepartureOpen(false);
      setDepForm({ startsAt: '', capacity: 20 });
      setActionMessage('Departure date added successfully. You can now publish the tour.');
      void queryClient.invalidateQueries({ queryKey: ['operator-departures'] });
    }
  });

  const decisionMutation = useMutation({
    mutationFn: ({ bookingId, decision }: { bookingId: string; decision: 'CONFIRM' | 'DECLINE' }) =>
      bookingService.operatorDecision(bookingId, decision),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['operator-bookings'] });
      setActionMessage('Booking decision saved. The traveler will receive an update.');
    }
  });

  const cancelMutation = useMutation({
    mutationFn: (bookingId: string) => bookingService.cancelBooking(bookingId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['operator-bookings'] });
      setActionMessage('Booking decision saved. The traveler will receive an update.');
    }
  });

  const approveOperatorMutation = useMutation({
    mutationFn: (id: string) => authService.approveOperator(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pending-operators'] });
      setActionMessage('Operator account approved.');
    }
  });

  if (!user) return null;

  return (
    <div className="shell" style={{ padding: '3rem 0' }}>
      {/* Dashboard Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <span className="eyebrow">{user.role.toUpperCase()} PORTAL</span>
          <h1 className="serif" style={{ fontSize: '2.25rem' }}>
            Welcome back, {user.name}
          </h1>
          <p style={{ color: 'var(--color-muted)' }}>
            Signed in as <code>{user.email}</code> • Role: <strong>{user.role}</strong>
          </p>
        </div>

        {user.role === 'operator' && (
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button
              onClick={() => setIsCreateTourOpen(true)}
              disabled={!user.operatorApproved}
              className="button button-primary"
            >
              <PlusCircle size={18} /> Propose New Tour
            </button>
          </div>
        )}
      </div>

      {refreshError && <InlineError message={refreshError} />}
      {actionMessage && <div className="action-success" role="status"><Check size={17} /> {actionMessage} <button type="button" onClick={() => setActionMessage('')} aria-label="Dismiss message"><X size={15} /></button></div>}
      {[publishTourMutation.error, decisionMutation.error, cancelMutation.error, approveOperatorMutation.error].filter(Boolean).map((err, index) => (
        <InlineError key={index} message={err instanceof Error ? err.message : 'Action failed. Please try again.'} />
      ))}
      {/* Operator Approval Notice if pending */}
      {user.role === 'operator' && !user.operatorApproved && (
        <div style={{ background: '#fef3c7', border: '1px solid #fde68a', borderRadius: 'var(--radius-md)', padding: '1.25rem', marginBottom: '2rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <AlertCircle size={28} color="#d97706" style={{ flexShrink: 0 }} />
          <div>
            <strong style={{ color: '#92400e' }}>Operator Account Pending Platform Approval</strong>
            <p style={{ color: '#78350f', fontSize: '0.9rem', marginTop: '0.25rem' }}>
              Your operator account must be approved by the platform administrator before your tour
              listings can be published to public travelers.
            </p>
            <button type="button" className="button button-secondary button-sm" style={{ marginTop: '.75rem' }} onClick={() => {
              void refreshUser().then(() => setRefreshError('')).catch((err: unknown) => setRefreshError(err instanceof Error ? err.message : 'Could not refresh account.'));
            }}>Check approval status</button>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 1. TRAVELER VIEW */}
      {/* ============================================================== */}
      {user.role === 'traveler' && (
        <div>
          <h3 style={{ marginBottom: '1rem' }}>My Reservations & Activity</h3>
          {travelerBookings.isLoading ? (
            <LoadingSpinner message="Loading your tour reservations..." />
          ) : travelerBookings.error ? (
            <InlineError message={(travelerBookings.error as Error).message} />
          ) : travelerBookings.data?.bookings.length === 0 ? (
            <div style={{ background: '#ffffff', padding: '3rem', borderRadius: 'var(--radius-lg)', textAlign: 'center', border: '1px solid var(--color-border)' }}>
              <p style={{ color: 'var(--color-muted)', marginBottom: '1rem' }}>
                You have not booked any tours yet.
              </p>
              <a href="/" className="button button-primary">Explore Experiences</a>
            </div>
          ) : (
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Tour Experience</th>
                    <th>Departure Date</th>
                    <th>Seats</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Hold Expiry</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {travelerBookings.data?.bookings.map((b) => (
                    <tr key={b.id}>
                      <td><code style={{ fontSize: '0.8rem' }}>{b.id.slice(-6)}</code></td>
                      <td><strong>{b.tourTitle}</strong></td>
                      <td>{formatDate(b.departureDate)}</td>
                      <td>{b.seats}</td>
                      <td>{formatCurrency(b.totalPrice)}</td>
                      <td><StatusBadge status={b.status} /></td>
                      <td>
                        {b.status === 'PENDING' && b.expiresAt ? (
                          <HoldTimer expiresAt={b.expiresAt} />
                        ) : (
                          <span style={{ color: 'var(--color-muted)', fontSize: '0.85rem' }}>—</span>
                        )}
                      </td>
                      <td>
                        {['PENDING', 'CONFIRMED'].includes(b.status) && (
                          <button
                            onClick={() => {
                              if (confirm('Are you sure you want to cancel this booking?')) {
                                cancelMutation.mutate(b.id);
                              }
                            }}
                            disabled={cancelMutation.isPending}
                            className="button button-secondary button-sm"
                            style={{ color: 'var(--color-danger)' }}
                          >
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. TOUR OPERATOR VIEW */}
      {/* ============================================================== */}
      {user.role === 'operator' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '3rem' }}>
          {/* Pending Reservation Requests to Confirm / Decline */}
          <div>
            <h3 style={{ marginBottom: '1rem' }}>Incoming Reservation Requests</h3>
            {operatorBookings.isLoading ? (
              <LoadingSpinner message="Checking pending requests..." />
            ) : operatorBookings.error ? (
              <InlineError message={(operatorBookings.error as Error).message} />
            ) : operatorBookings.data?.bookings.length === 0 ? (
              <div style={{ background: '#ffffff', padding: '2rem', borderRadius: 'var(--radius-lg)', textAlign: 'center', border: '1px solid var(--color-border)', color: 'var(--color-muted)' }}>
                No active booking requests at the moment.
              </div>
            ) : (
              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>Ref</th>
                      <th>Tour</th>
                      <th>Departure</th>
                      <th>Seats</th>
                      <th>Revenue</th>
                      <th>Hold Timer</th>
                      <th>Status</th>
                      <th>Operator Decision</th>
                    </tr>
                  </thead>
                  <tbody>
                    {operatorBookings.data?.bookings.map((b) => (
                      <tr key={b.id}>
                        <td><code style={{ fontSize: '0.8rem' }}>{b.id.slice(-6)}</code></td>
                        <td><strong>{b.tourTitle}</strong></td>
                        <td>{formatDate(b.departureDate)}</td>
                        <td>{b.seats}</td>
                        <td>{formatCurrency(b.totalPrice)}</td>
                        <td>
                          {b.status === 'PENDING' && b.expiresAt ? (
                            <HoldTimer expiresAt={b.expiresAt} />
                          ) : (
                            <span style={{ color: 'var(--color-muted)', fontSize: '0.85rem' }}>—</span>
                          )}
                        </td>
                        <td><StatusBadge status={b.status} /></td>
                        <td>
                          {b.status === 'PENDING' ? (
                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                              <button
                                onClick={() => decisionMutation.mutate({ bookingId: b.id, decision: 'CONFIRM' })}
                                disabled={decisionMutation.isPending}
                                className="button button-dark button-sm"
                                style={{ background: 'var(--color-success)' }}
                              >
                                <Check size={14} /> Confirm
                              </button>
                              <button
                                onClick={() => decisionMutation.mutate({ bookingId: b.id, decision: 'DECLINE' })}
                                disabled={decisionMutation.isPending}
                                className="button button-danger button-sm"
                              >
                                <X size={14} /> Decline
                              </button>
                            </div>
                          ) : (
                            <span style={{ color: 'var(--color-muted)', fontSize: '0.85rem' }}>Concluded</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Operator Tours Listings */}
          <div>
            <h3 style={{ marginBottom: '1rem' }}>My Tour Listings</h3>
            {operatorTours.isLoading ? (
              <LoadingSpinner message="Loading listings..." />
            ) : operatorTours.error ? (
              <InlineError message={(operatorTours.error as Error).message} />
            ) : operatorTours.data?.tours.length === 0 ? (
              <div style={{ background: '#ffffff', padding: '2rem', borderRadius: 'var(--radius-lg)', textAlign: 'center', border: '1px solid var(--color-border)', color: 'var(--color-muted)' }}>
                You have not created any tour experiences yet. Click "Propose New Tour" to begin.
              </div>
            ) : (
              <div className="table-responsive">
                <table>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Destination</th>
                      <th>Duration</th>
                      <th>Price</th>
                      <th>Publication Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {operatorTours.data?.tours.map((t) => (
                      <tr key={t.id}>
                        <td><strong>{t.title}</strong></td>
                        <td><span className="tour-badge">{t.category}</span></td>
                        <td>{t.destination}</td>
                        <td>{t.durationHours}h</td>
                        <td>{formatCurrency(t.price, t.currency)}</td>
                        <td>
                          {t.published ? (
                            <span className="badge badge-confirmed">Published</span>
                          ) : (
                            <span className="badge badge-pending">Draft / Unpublished</span>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {!t.published && (
                              <button
                                onClick={() => publishTourMutation.mutate(t.id)}
                                disabled={publishTourMutation.isPending}
                                className="button button-primary button-sm"
                                title="Publish listing for travelers"
                              >
                                <Send size={14} /> Publish
                              </button>
                            )}
                            <button
                              onClick={() => {
                                setSelectedTourForDep(t.id);
                                setIsAddDepartureOpen(true);
                              }}
                              className="button button-secondary button-sm"
                            >
                              <Calendar size={14} /> Add Date
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 3. PLATFORM ADMINISTRATOR VIEW */}
      {/* ============================================================== */}
      {user.role === 'admin' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <ShieldCheck size={28} color="var(--color-brand)" />
            <h3>Operator Account Governance & Approvals</h3>
          </div>

          {pendingOperators.isLoading ? (
            <LoadingSpinner message="Checking pending operator applications..." />
          ) : pendingOperators.error ? (
            <InlineError message={(pendingOperators.error as Error).message} />
          ) : pendingOperators.data?.operators.length === 0 ? (
            <div style={{ background: '#ffffff', padding: '3rem', borderRadius: 'var(--radius-lg)', textAlign: 'center', border: '1px solid var(--color-border)', color: 'var(--color-muted)' }}>
              All tour operator accounts are approved. No pending review requests.
            </div>
          ) : (
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>Operator Name</th>
                    <th>Email Address</th>
                    <th>Registration Date</th>
                    <th>Approval Status</th>
                    <th>Governance Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingOperators.data?.operators.map((op) => (
                    <tr key={op.id}>
                      <td><strong>{op.name}</strong></td>
                      <td>{op.email}</td>
                      <td>{op.createdAt ? formatDate(op.createdAt) : 'Recently'}</td>
                      <td><span className="badge badge-pending">Pending Approval</span></td>
                      <td>
                        <button
                          onClick={() => approveOperatorMutation.mutate(op.id)}
                          disabled={approveOperatorMutation.isPending}
                          className="button button-dark button-sm"
                          style={{ background: 'var(--color-success)' }}
                        >
                          <Check size={14} /> Approve Operator
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* CREATE TOUR MODAL */}
      {/* ============================================================== */}
      <Modal
        isOpen={isCreateTourOpen}
        onClose={() => setIsCreateTourOpen(false)}
        title="Propose a New Tour Experience"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const file = new FormData(e.currentTarget).get('tourPhoto');
            createTourMutation.mutate(file instanceof File && file.name ? file : null);
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
        >
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
              Tour Title:
            </label>
            <input
              type="text"
              required
              minLength={5}
              maxLength={120}
              placeholder="e.g. Yala National Park Morning Safari"
              value={tourForm.title}
              onChange={(e) => setTourForm({ ...tourForm, title: e.target.value })}
              style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Category:
              </label>
              <select
                value={tourForm.category}
                onChange={(e) => setTourForm({ ...tourForm, category: e.target.value as TourCategory })}
                style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
              >
                {CATEGORIES.filter((c) => c !== 'All experiences').map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Destination:
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Yala, Ella, Galle"
                value={tourForm.destination}
                onChange={(e) => setTourForm({ ...tourForm, destination: e.target.value })}
                style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
              Meeting Location:
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Main Gate Safari Desk"
              value={tourForm.meetingLocation}
              onChange={(e) => setTourForm({ ...tourForm, meetingLocation: e.target.value })}
              style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Duration (Hours):
              </label>
              <input
                type="number"
                min={0.5}
                max={240}
                step={0.5}
                required
                value={tourForm.durationHours}
                onChange={(e) => setTourForm({ ...tourForm, durationHours: Number(e.target.value) })}
                style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Price (LKR):
              </label>
              <input
                type="number"
                min={0}
                required
                value={tourForm.price}
                onChange={(e) => setTourForm({ ...tourForm, price: Number(e.target.value) })}
                style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
              Description:
            </label>
            <textarea
              required
              rows={4}
              minLength={20}
              placeholder="Detailed itinerary and requirements..."
              value={tourForm.description}
              onChange={(e) => setTourForm({ ...tourForm, description: e.target.value })}
              style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', fontFamily: 'inherit' }}
            />
          </div>

          <div>
            <label htmlFor="tour-photo" className="tour-photo-label">Tour photo</label>
            <input id="tour-photo" name="tourPhoto" type="file" required accept={TOUR_IMAGE_MIME_TYPES.join(',')} aria-describedby="tour-photo-hint" />
            <small id="tour-photo-hint" className="tour-photo-hint">JPEG, PNG, or WebP up to 512 KB.</small>
          </div>

          {createTourMutation.isError && (
            <InlineError message={(createTourMutation.error as Error).message} />
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
            <button
              type="button"
              onClick={() => setIsCreateTourOpen(false)}
              className="button button-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createTourMutation.isPending}
              className="button button-primary"
            >
              {createTourMutation.isPending ? 'Saving...' : 'Create Draft Tour'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ============================================================== */}
      {/* ADD DEPARTURE MODAL */}
      {/* ============================================================== */}
      <Modal
        isOpen={isAddDepartureOpen}
        onClose={() => setIsAddDepartureOpen(false)}
        title="Schedule Departure & Capacity"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createDepartureMutation.mutate();
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
        >
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
              Departure Date & Time:
            </label>
            <input
              type="datetime-local"
              required
              value={depForm.startsAt}
              onChange={(e) => setDepForm({ ...depForm, startsAt: e.target.value })}
              style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>
              Total Participant Capacity (Seats):
            </label>
            <input
              type="number"
              min={1}
              max={500}
              required
              value={depForm.capacity}
              onChange={(e) => setDepForm({ ...depForm, capacity: Number(e.target.value) })}
              style={{ width: '100%', padding: '0.65rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
            />
          </div>

          {createDepartureMutation.isError && (
            <InlineError message={(createDepartureMutation.error as Error).message} />
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
            <button
              type="button"
              onClick={() => setIsAddDepartureOpen(false)}
              className="button button-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createDepartureMutation.isPending}
              className="button button-primary"
            >
              {createDepartureMutation.isPending ? 'Scheduling...' : 'Open Departure Schedule'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

