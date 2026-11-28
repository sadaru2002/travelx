import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { notificationService } from '../../services/notificationService.js';
import { useAuth } from '../auth/AuthContext.js';

export const NotificationBadge: React.FC = () => {
  const { user } = useAuth();

  const { data } = useQuery({
    queryKey: ['notifications-badge'],
    queryFn: () => notificationService.getMyNotifications(),
    enabled: !!user,
    refetchInterval: 15000 // Poll every 15s for updates
  });

  const unreadCount = data?.notifications.filter((n) => !n.readAt).length || 0;

  return (
    <Link
      to="/notifications"
      style={{
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--color-dark)',
        padding: '0.5rem',
        borderRadius: '50%',
        textDecoration: 'none'
      }}
      title="Notifications"
    >
      <Bell size={20} />
      {unreadCount > 0 && (
        <span
          style={{
            position: 'absolute',
            top: 2,
            right: 2,
            background: 'var(--color-accent)',
            color: '#ffffff',
            borderRadius: '50%',
            fontSize: '0.65rem',
            fontWeight: 800,
            width: 18,
            height: 18,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </Link>
  );
};

