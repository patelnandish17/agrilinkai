import { create } from 'zustand';
import { supabase } from '@/lib/supabase';

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

interface NotificationState {
  notifications: Notification[];
  loading: boolean;
  unreadCount: number;
  fetchNotifications: (userId: string) => Promise<void>;
  markAsRead: (id: string, userId: string) => Promise<void>;
  markAllAsRead: (userId: string) => Promise<void>;
  deleteNotification: (id: string, userId: string) => Promise<void>;
  subscribeToRealtime: (userId: string) => () => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  loading: false,
  unreadCount: 0,

  fetchNotifications: async (userId: string) => {
    set({ loading: true });
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const items = (data as Notification[]) || [];
      const unread = items.filter(n => !n.read).length;
      set({ notifications: items, unreadCount: unread });
    } catch (err) {
      console.error("Error fetching notifications:", err);
    } finally {
      set({ loading: false });
    }
  },

  markAsRead: async (id: string, userId: string) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', id)
        .eq('user_id', userId);

      if (error) throw error;

      const updated = get().notifications.map(n => 
        n.id === id ? { ...n, read: true } : n
      );
      const unread = updated.filter(n => !n.read).length;
      set({ notifications: updated, unreadCount: unread });
    } catch (err) {
      console.error("Error marking notification read:", err);
    }
  },

  markAllAsRead: async (userId: string) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', userId);

      if (error) throw error;

      const updated = get().notifications.map(n => ({ ...n, read: true }));
      set({ notifications: updated, unreadCount: 0 });
    } catch (err) {
      console.error("Error marking all read:", err);
    }
  },

  deleteNotification: async (id: string, userId: string) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (error) throw error;

      const filtered = get().notifications.filter(n => n.id !== id);
      const unread = filtered.filter(n => !n.read).length;
      set({ notifications: filtered, unreadCount: unread });
    } catch (err) {
      console.error("Error deleting notification:", err);
    }
  },

  subscribeToRealtime: (userId: string) => {
    const channel = supabase
      .channel(`notifications-user-${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`
        },
        (payload) => {
          const newNotif = payload.new as Notification;
          set((state) => {
            // Avoid duplicate additions
            if (state.notifications.some(n => n.id === newNotif.id)) {
              return state;
            }
            const updated = [newNotif, ...state.notifications];
            return {
              notifications: updated,
              unreadCount: updated.filter(n => !n.read).length
            };
          });
        }
      )
      .subscribe();

    // Return unsubscriber function
    return () => {
      supabase.removeChannel(channel);
    };
  }
}));
