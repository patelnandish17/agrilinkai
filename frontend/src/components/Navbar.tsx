'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { 
  Sprout, 
  Bell, 
  Map, 
  ShoppingBag, 
  AlertTriangle, 
  LogOut, 
  User as UserIcon,
  Menu,
  X,
  Check
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const { user, profile, signOut } = useAuthStore();
  const { notifications, unreadCount, fetchNotifications, markAsRead } = useNotificationStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (user?.id) {
      fetchNotifications(user.id);
    }
  }, [user?.id, fetchNotifications]);

  const handleSignOut = async () => {
    await signOut();
    queryClient.clear(); // Clear React Query cache
  };

  const navLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: Sprout },
    { href: '/map', label: 'Interactive Map', icon: Map },
    { href: '/marketplace', label: 'Residue Market', icon: ShoppingBag },
    { href: '/alerts', label: 'Alerts & Outbreaks', icon: AlertTriangle },
  ];

  if (profile?.role === 'Admin') {
    navLinks.push({ href: '/admin', label: 'Admin Panel', icon: UserIcon });
  }

  // Hide nav on landing page or login page
  const isLandingPage = pathname === '/';
  const isLoginPage = pathname === '/login';

  if (isLoginPage) return null;

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href={user ? "/dashboard" : "/"} className="flex items-center gap-2 group">
              <div className="bg-green-600 text-white p-2 rounded-xl group-hover:scale-105 transition-transform duration-200 shadow-md shadow-green-500/20">
                <Sprout className="h-5 w-5" />
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-800">
                Agri<span className="text-green-600">Lens</span> <span className="text-xs font-semibold bg-green-100 text-green-800 px-1.5 py-0.5 rounded-md ml-1">AI</span>
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          {user && (
            <div className="hidden md:flex items-center space-x-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-green-50 text-green-700 shadow-sm border border-green-100/50'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? 'text-green-600' : 'text-slate-400'}`} />
                    {link.label}
                  </Link>
                );
              })}
            </div>
          )}

          {/* User Section & Notifications */}
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <>
                {/* Notifications Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="relative p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-full transition-colors duration-200"
                  >
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white ring-2 ring-white animate-pulse">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {showNotifications && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50">
                      <div className="px-4 py-2 border-b border-slate-100 flex justify-between items-center">
                        <span className="font-semibold text-slate-800 text-sm">Notifications</span>
                        <Link 
                          href="/notifications" 
                          onClick={() => setShowNotifications(false)}
                          className="text-xs text-green-600 hover:text-green-700 hover:underline"
                        >
                          View all
                        </Link>
                      </div>
                      <div className="max-h-64 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="px-4 py-6 text-center text-xs text-slate-500">
                            No notifications yet
                          </div>
                        ) : (
                          notifications.slice(0, 5).map((n) => (
                            <div 
                              key={n.id} 
                              className={`px-4 py-3 hover:bg-slate-50 border-b border-slate-50 flex justify-between items-start gap-2 ${
                                !n.read ? 'bg-green-50/20' : ''
                              }`}
                            >
                              <div className="flex-1">
                                <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                                <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                              </div>
                              {!n.read && (
                                <button
                                  onClick={() => markAsRead(n.id, user.id)}
                                  className="text-green-600 hover:text-green-700 p-1 rounded hover:bg-green-100"
                                  title="Mark as read"
                                >
                                  <Check className="h-3 w-3" />
                                </button>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* User Profile Info */}
                <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-800 line-clamp-1">
                      {profile?.name || user.email}
                    </p>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-2xs font-semibold bg-green-100 text-green-800 border border-green-200">
                      {profile?.role || 'Farmer'}
                    </span>
                  </div>
                  
                  <button
                    onClick={handleSignOut}
                    className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                    title="Sign Out"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link
                  href="/login"
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-colors"
                >
                  Log In
                </Link>
                <Link
                  href="/login?signup=true"
                  className="px-4 py-2 text-sm font-medium bg-green-600 hover:bg-green-700 text-white rounded-lg transition-all shadow-md shadow-green-500/10 hover:shadow-green-500/20"
                >
                  Register
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-500 hover:text-slate-800 rounded-lg"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && user && (
        <div className="md:hidden border-t border-slate-200 bg-white py-3 px-4 space-y-1 shadow-inner">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-base font-semibold ${
                  isActive
                    ? 'bg-green-50 text-green-700'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="h-5 w-5" />
                {link.label}
              </Link>
            );
          })}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-slate-800">{profile?.name}</span>
              <span className="text-xs text-slate-500">{profile?.role}</span>
            </div>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleSignOut();
              }}
              className="flex items-center gap-1.5 text-red-600 font-semibold px-4 py-2 hover:bg-red-50 rounded-lg"
            >
              <LogOut className="h-5 w-5" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
