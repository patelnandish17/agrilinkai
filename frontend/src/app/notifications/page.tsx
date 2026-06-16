'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { SkeletonCard } from '@/components/SkeletonLoader';
import { 
  Bell, 
  CheckCheck, 
  Trash2, 
  Clock, 
  Check, 
  Volume2, 
  Info,
  ShieldAlert,
  Flame,
  ArrowLeft
} from 'lucide-react';
import Link from 'next/link';

export default function NotificationsPage() {
  const router = useRouter();
  const { user, profile } = useAuthStore();
  const { 
    notifications, 
    loading, 
    fetchNotifications, 
    markAsRead, 
    markAllAsRead, 
    deleteNotification 
  } = useNotificationStore();

  // Route protection
  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  // Fetch notifications
  useEffect(() => {
    if (user?.id) {
      fetchNotifications(user.id);
    }
  }, [user?.id, fetchNotifications]);

  if (!user || !profile) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
        <Navbar />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
          <SkeletonCard count={3} />
        </div>
        <Footer />
      </div>
    );
  }

  const handleMarkAllRead = () => {
    markAllAsRead(user.id);
  };

  const getIcon = (title: string) => {
    const t = title.toLowerCase();
    if (t.includes('outbreak') || t.includes('disease') || t.includes('danger')) {
      return (
        <div className="bg-red-100 text-red-600 p-2.5 rounded-xl shrink-0">
          <ShieldAlert className="h-5 w-5" />
        </div>
      );
    }
    if (t.includes('buyer') || t.includes('residue') || t.includes('market')) {
      return (
        <div className="bg-green-100 text-green-600 p-2.5 rounded-xl shrink-0">
          <Flame className="h-5 w-5" />
        </div>
      );
    }
    return (
      <div className="bg-slate-100 text-slate-600 p-2.5 rounded-xl shrink-0">
        <Info className="h-5 w-5" />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      <Navbar />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full space-y-6">
        
        {/* Header toolbar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <Link href="/dashboard" className="text-2xs font-bold text-slate-500 hover:text-green-600 flex items-center gap-1">
              <ArrowLeft className="h-3 w-3" /> Back to Dashboard
            </Link>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Bell className="h-6 w-6 text-green-600" /> Farm Notifications Feed
            </h1>
          </div>

          {notifications.some(n => !n.read) && (
            <button
              onClick={handleMarkAllRead}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-bold shadow-sm transition-all"
            >
              <CheckCheck className="h-4 w-4 text-green-600" /> Mark All As Read
            </button>
          )}
        </div>

        {/* Notifications feed list */}
        {loading ? (
          <div className="space-y-4">
            <SkeletonCard count={3} />
          </div>
        ) : notifications.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-12 text-center space-y-3">
            <Bell className="h-10 w-10 text-slate-200 mx-auto" />
            <p className="text-sm text-slate-500">Your notifications feed is clear.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((n) => (
              <div 
                key={n.id} 
                className={`bg-white rounded-2xl border p-5 flex items-start gap-4 transition-all ${
                  !n.read 
                    ? 'border-green-300 shadow-sm bg-green-50/5' 
                    : 'border-slate-200/60 shadow-xs'
                }`}
              >
                {getIcon(n.title)}

                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-800 text-sm">{n.title}</span>
                    <span className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {new Date(n.created_at).toLocaleDateString()} at {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{n.message}</p>
                  
                  <div className="flex justify-end gap-2 pt-2 border-t border-slate-50 mt-2">
                    {!n.read && (
                      <button
                        onClick={() => markAsRead(n.id, user.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-50 hover:bg-green-100 text-green-700 rounded-md text-[10px] font-bold border border-green-200 transition-all"
                      >
                        <Check className="h-3 w-3" /> Mark Read
                      </button>
                    )}
                    <button
                      onClick={() => deleteNotification(n.id, user.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-50 hover:bg-red-50 hover:text-red-700 text-slate-500 rounded-md text-[10px] font-bold border border-slate-200 transition-all hover:border-red-200"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
