import React, { useState, useEffect } from 'react';
import { Bell, AlertTriangle, Droplets, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { fetchTanks } from '../../../api';




const NotificationBell = () => {
  const { user } = useAuth();

  const [tanks, setTanks] = useState([]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        if (!user || !user.id) return;
        const rows = await fetchTanks();
        const data = Array.isArray(rows) ? rows : (rows?.data ?? rows ?? []);

        const normalized = (Array.isArray(data) ? data : []).map((r) => {
          const capacity = Number(r.total_capacity ?? r.capacity ?? r.totalCapacity ?? r.capacity_liters ?? 0) || 0;
          const current = Number(r.current_level ?? r.currentLevel ?? r.current_level_liters ?? 0) || 0;
          return {
            id: r.tank_id ?? r.id ?? r._id ?? r.tankId ?? null,
            tankNumber: r.tank_no ?? r.tank_name ?? r.tankNumber ?? r.name ?? `Tank-${r.tank_id ?? r.id ?? ''}`,
            capacity,
            currentLevel: current,
          };
        });

        if (mounted) setTanks(normalized);
      } catch (err) {
        console.error('[NotificationBell] Failed to fetch tanks', err);
      }
    };
    load();
    return () => { mounted = false; };
  }, [user]);

  const lowTanks = tanks.filter((t) => t.capacity > 0 && (t.currentLevel / t.capacity) * 100 <= 20);
  const warningTanks = tanks.filter((t) => {
    if (!t.capacity) return false;
    const pct = (t.currentLevel / t.capacity) * 100;
    return pct > 20 && pct <= 50;
  });

  const buildNotifications = () => {
    const notifs = [];
    lowTanks.forEach((t) => {
      const pct = Math.round((t.currentLevel / t.capacity) * 100);
      notifs.push({
        id: `critical-${t.id}`,
        type: 'critical',
        title: `Critical: ${t.tankNumber}`,
        message: `Water level at ${pct}% (${t.currentLevel.toLocaleString()} L). Immediate refill needed!`,
        time: 'Just now',
        read: false,
      });
    });
    warningTanks.forEach((t) => {
      const pct = Math.round((t.currentLevel / t.capacity) * 100);
      notifs.push({
        id: `warning-${t.id}`,
        type: 'warning',
        title: `Warning: ${t.tankNumber}`,
        message: `Water level at ${pct}% (${t.currentLevel.toLocaleString()} L). Consider scheduling a refill.`,
        time: '10 min ago',
        read: false,
      });
    });
    return notifs;
  };

  const [notifications, setNotifications] = useState(buildNotifications);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const dismissNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5 text-muted-foreground" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground">
              {unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-4 py-3">
          <h4 className="text-sm font-semibold">Notifications</h4>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="text-xs text-primary hover:underline"
            >
              Mark all read
            </button>
          )}
        </div>

        {/* List */}
        <div className="max-h-80 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Droplets className="h-8 w-8 mb-2 opacity-40" />
              <p className="text-sm">No notifications</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={cn(
                  'flex gap-3 px-4 py-3 border-b last:border-0 transition-colors',
                  !n.read && 'bg-primary/5'
                )}
              >
                <div
                  className={cn(
                    'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                    n.type === 'critical'
                      ? 'bg-destructive/15 text-destructive'
                      : 'bg-warning/15 text-warning'
                  )}
                >
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium leading-tight">{n.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
                    {n.message}
                  </p>
                  <p className="text-[10px] text-muted-foreground mt-1">{n.time}</p>
                </div>
                <button
                  onClick={() => dismissNotification(n.id)}
                  className="shrink-0 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationBell;
