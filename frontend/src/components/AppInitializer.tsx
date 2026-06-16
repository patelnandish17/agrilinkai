'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';

export default function AppInitializer({ children }: { children: React.ReactNode }) {
  const initializeAuth = useAuthStore(state => state.initialize);
  const user = useAuthStore(state => state.user);
  const subscribeToNotifications = useNotificationStore(state => state.subscribeToRealtime);

  // Initialize auth session
  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  // Subscribe to real-time notifications when user is loaded
  useEffect(() => {
    if (user?.id) {
      const unsubscribe = subscribeToNotifications(user.id);
      return () => {
        unsubscribe();
      };
    }
  }, [user?.id, subscribeToNotifications]);

  return <>{children}</>;
}
