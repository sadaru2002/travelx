import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { notificationService } from '../services/notificationService.js';
import { formatDate } from '../utils/formatters.js';
import { LoadingSpinner } from '../components/LoadingSpinner.js';
import { InlineError } from '../components/InlineError.js';
import { EmptyState } from '../components/EmptyState.js';

export const Notifications: React.FC = () => {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => notificationService.getMyNotifications()
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => notificationService.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['notifications-badge'] });
    }
  });

  return (
    <div className="shell" style={{ padding: '3rem 0', maxWidth: 800 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
        <Bell size={28} color="var(--color-brand)" />
        <div>
          <h2 className="serif">Activity & Booking Notifications</h2>
          <p style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }}>
            Event-driven reservation updates and status alerts
          </p>
        </div>
      </div>

      {markReadMutation.error && <InlineError message={(markReadMutation.error as Error).message} />}
      {isLoading ? (
        <LoadingSpinner message="Retrieving your notifications..." />
      ) : error ? (
        <InlineError message={(error as Error).message} />
      ) : !data?.notifications || data.notifications.length === 0 ? (
        <EmptyState
          title="No notifications yet"
          description="When you request, confirm, or cancel bookings, status alerts will be delivered here."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {data.notifications.map((n) => {
            const isRead = !!n.readAt;

            return (
              <div
                key={n.id}
                style={{
                  background: isRead ? '#ffffff' : 'var(--color-brand-light)',
                  border: `1px solid ${isRead ? 'var(--color-border)' : 'var(--color-brand)'}`,
                  borderRadius: 'var(--radius-md)',
                  padding: '1.25rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem'
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        color: isRead ? 'var(--color-muted)' : 'var(--color-brand)'
                      }}
                    >
                      {n.type}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>
                      • {n.createdAt ? formatDate(n.createdAt) : 'Recently'}
                    </span>
                  </div>
                  <p style={{ color: 'var(--color-dark)', fontSize: '0.95rem' }}>{n.message}</p>
                </div>

                {!isRead && (
                  <button
                    onClick={() => markReadMutation.mutate(n.id)}
                    disabled={markReadMutation.isPending}
                    className="button button-secondary button-sm"
                    title="Mark as read"
                  >
                    <Check size={14} /> Mark Read
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

